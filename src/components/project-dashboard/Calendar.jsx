import { useState, useEffect } from 'react';
import { Card, Badge } from '@components/common';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { taskDB } from '@services/indexedDB.service';
import { formatDate } from '@utils/date';
import { PRIORITY_COLORS } from '@config/constants';

const Calendar = ({ project }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTasks, setSelectedTasks] = useState([]);

  useEffect(() => {
    loadTasks();
  }, [project.id]);

  const loadTasks = async () => {
    const projectTasks = await taskDB.getByProject(project.id);
    setTasks(projectTasks.filter(t => t.dueDate));
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    return { daysInMonth, startingDayOfWeek, firstDay, lastDay };
  };

  const getTasksForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(task => {
      const taskDate = new Date(task.dueDate).toISOString().split('T')[0];
      return taskDate === dateStr;
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDateClick = (day) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    setSelectedDate(date);
    setSelectedTasks(getTasksForDate(date));
  };

  const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  const projectStartDate = new Date(project.startDate);
  const projectEndDate = new Date(project.endDate);

  return (
    <div className="space-y-6">
      {/* Project Timeline */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Project Timeline
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Start Date</p>
              <div className="flex items-center gap-2 text-lg font-medium text-gray-900 dark:text-white">
                <CalendarIcon className="w-5 h-5 text-green-500" />
                {formatDate(project.startDate)}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">End Date</p>
              <div className="flex items-center gap-2 text-lg font-medium text-gray-900 dark:text-white">
                <CalendarIcon className="w-5 h-5 text-red-500" />
                {formatDate(project.endDate)}
              </div>
            </div>
          </div>
          
          {/* Duration */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Project Duration:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {Math.ceil((projectEndDate - projectStartDate) / (1000 * 60 * 60 * 24))} days
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Calendar */}
      <Card>
        <div className="p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Task Calendar
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevMonth}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-lg font-medium text-gray-900 dark:text-white min-w-[200px] text-center">
                {monthName}
              </span>
              <button
                onClick={handleNextMonth}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="text-center text-sm font-medium text-gray-600 dark:text-gray-400 py-2">
                {day}
              </div>
            ))}

            {/* Empty cells before first day */}
            {Array.from({ length: startingDayOfWeek }).map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}

            {/* Calendar days */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
              const dayTasks = getTasksForDate(date);
              const isToday = new Date().toDateString() === date.toDateString();
              const isSelected = selectedDate?.toDateString() === date.toDateString();

              return (
                <button
                  key={day}
                  onClick={() => handleDateClick(day)}
                  className={`
                    aspect-square p-2 rounded-lg border transition-all
                    ${isToday ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}
                    ${isSelected ? 'ring-2 ring-primary-500' : ''}
                    ${dayTasks.length > 0 ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}
                  `}
                >
                  <div className="text-sm font-medium text-gray-900 dark:text-white">{day}</div>
                  {dayTasks.length > 0 && (
                    <div className="flex items-center justify-center mt-1">
                      <span className="text-xs bg-primary-500 text-white rounded-full w-5 h-5 flex items-center justify-center">
                        {dayTasks.length}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Selected Date Tasks */}
      {selectedDate && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Tasks on {formatDate(selectedDate)}
            </h3>
            
            {selectedTasks.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">No tasks scheduled for this date</p>
            ) : (
              <div className="space-y-3">
                {selectedTasks.map(task => (
                  <div
                    key={task.id}
                    className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-300 dark:hover:border-primary-600 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <Badge className={PRIORITY_COLORS[task.priority]} size="sm">
                            {task.priority}
                          </Badge>
                          {task.estimatedHours && (
                            <div className="flex items-center gap-1 text-xs text-gray-500">
                              <Clock className="w-3 h-3" />
                              {task.estimatedHours}h
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};

export default Calendar;