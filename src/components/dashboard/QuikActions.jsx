import { useNavigate } from 'react-router-dom';
import { FolderPlus, Plus, Users, BarChart3 } from 'lucide-react';
import { Card, Button } from '@components/common';
import { ROUTES } from '@config/constants';

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      icon: FolderPlus,
      label: 'New Project',
      description: 'Create a new project',
      color: 'primary',
      onClick: () => navigate(ROUTES.PROJECT_CREATE),
    },
    {
      icon: Plus,
      label: 'New Task',
      description: 'Add a new task',
      color: 'success',
      onClick: () => navigate(ROUTES.TASK_CREATE),
    },
    {
      icon: Users,
      label: 'View Team',
      description: 'Manage team members',
      color: 'info',
      onClick: () => navigate(ROUTES.TEAM),
    },
    {
      icon: BarChart3,
      label: 'Reports',
      description: 'View analytics',
      color: 'warning',
      onClick: () => navigate(ROUTES.REPORTS),
    },
  ];

  const colorStyles = {
    primary: 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/30',
    success: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30',
    info: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30',
    warning: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/30',
  };

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Quick Actions
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Get started with common tasks
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.label}
              onClick={action.onClick}
              className={`p-4 rounded-lg text-left transition-all duration-200 ${colorStyles[action.color]}`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {action.label}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                    {action.description}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
};

export default QuickActions;