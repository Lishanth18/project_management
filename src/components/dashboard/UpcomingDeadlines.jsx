import { useNavigate } from 'react-router-dom';
import { Clock, AlertCircle } from 'lucide-react';
import { Card, Badge, EmptyState } from '@components/common';
import { formatDate, getDaysUntil, isOverdue } from '@utils/date';
import { PRIORITY_COLORS } from '@config/constants';

const UpcomingDeadlines = ({ tasks = [] }) => {
  const navigate = useNavigate();

  const getDeadlineStatus = (dueDate) => {
    const days = getDaysUntil(dueDate);
    
    if (isOverdue(dueDate)) {
      return { label: 'Overdue', color: 'danger' };
    } else if (days === 0) {
      return { label: 'Due Today', color: 'warning' };
    } else if (days === 1) {
      return { label: 'Due Tomorrow', color: 'warning' };
    } else {
      return { label: `${days} days left`, color: 'info' };
    }
  };

  const sortedTasks = [...tasks].sort((a, b) => 
    new Date(a.dueDate) - new Date(b.dueDate)
  );

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Upcoming Deadlines
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Tasks due soon
        </p>
      </div>

      {sortedTasks.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No upcoming deadlines"
          description="You're all caught up!"
          className="py-8"
        />
      ) : (
        <div className="space-y-3">
          {sortedTasks.slice(0, 5).map((task) => {
            const deadlineStatus = getDeadlineStatus(task.dueDate);
            const isTaskOverdue = isOverdue(task.dueDate);

            return (
              <div
                key={task.id}
                onClick={() => navigate(`/tasks/${task.id}`)}
                className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-600 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-gray-900 dark:text-white truncate">
                        {task.title}
                      </h4>
                      {isTaskOverdue && (
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={deadlineStatus.color} size="sm">
                        {deadlineStatus.label}
                      </Badge>
                      <span className={`badge badge-sm ${PRIORITY_COLORS[task.priority]}`}>
                        {task.priority}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(task.dueDate)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {sortedTasks.length > 5 && (
            <button
              onClick={() => navigate('/tasks')}
              className="w-full text-center text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 py-2"
            >
              View all {sortedTasks.length} tasks
            </button>
          )}
        </div>
      )}
    </Card>
  );
};

export default UpcomingDeadlines;