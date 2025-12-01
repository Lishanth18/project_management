import { CheckCircle, Plus, Edit, Trash2, Users } from 'lucide-react';
import { Card, Avatar, EmptyState } from '@components/common';
import { getRelativeTime } from '@utils/date';

const RecentActivity = ({ activities = [] }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'task_completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'task_created':
        return <Plus className="w-5 h-5 text-blue-500" />;
      case 'task_updated':
        return <Edit className="w-5 h-5 text-orange-500" />;
      case 'task_deleted':
        return <Trash2 className="w-5 h-5 text-red-500" />;
      case 'member_added':
        return <Users className="w-5 h-5 text-purple-500" />;
      default:
        return <CheckCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <div className="mb-3 flex-none">
        <h3 className="text-base font-semibold text-gray-900 dark:text-white">
          Recent Activity
        </h3>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Latest updates
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <EmptyState
            title="No recent activity"
            description="Activity will appear here"
            className="py-4"
          />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2">
          {activities.map((activity) => (
            <div
              key={activity.id}
              className="flex gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex-shrink-0">
                <Avatar name={activity.userName} size="sm" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-900 dark:text-white">
                      <span className="font-medium">{activity.userName}</span>
                      {' '}{activity.action}
                    </p>
                    {activity.details && (
                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate mt-0.5">
                        {activity.details}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

export default RecentActivity;