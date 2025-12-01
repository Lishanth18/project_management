import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, AlertCircle } from 'lucide-react';
import { Card, Badge } from '@components/common';
import { formatDate } from '@utils/date';
import { PRIORITY_COLORS } from '@config/constants';

const UpcomingDeadlines = ({ tasks = [] }) => {
  const navigate = useNavigate();

  const getTimeUntilDue = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { text: 'Overdue', color: 'text-red-600 dark:text-red-400', urgent: true };
    if (diffDays === 0) return { text: 'Due today', color: 'text-orange-600 dark:text-orange-400', urgent: true };
    if (diffDays === 1) return { text: 'Due tomorrow', color: 'text-yellow-600 dark:text-yellow-400', urgent: false };
    return { text: `${diffDays} days left`, color: 'text-gray-600 dark:text-gray-400', urgent: false };
  };

  return (
    <Card className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Upcoming Deadlines
          </h2>
        </div>
        <Badge variant="secondary" size="sm">{tasks.length}</Badge>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Calendar className="w-12 h-12 text-gray-400 dark:text-gray-600 mb-3" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No upcoming deadlines
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
          {tasks.map((task) => {
            const timeInfo = getTimeUntilDue(task.dueDate);
            return (
              <div
                key={task.id}
                onClick={() => navigate(`/tasks/${task.id}`)}
                className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-300 dark:hover:border-primary-600 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-sm font-medium text-gray-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-2">
                    {task.title}
                  </h3>
                  {timeInfo.urgent && (
                    <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  )}
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-600 dark:text-gray-400">
                      {formatDate(task.dueDate)}
                    </span>
                  </div>
                  <span className={`font-medium ${timeInfo.color}`}>
                    {timeInfo.text}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <Badge className={PRIORITY_COLORS[task.priority]} size="sm">
                    {task.priority}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

export default UpcomingDeadlines;