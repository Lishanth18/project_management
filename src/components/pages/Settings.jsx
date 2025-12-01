import { useState } from 'react';
import { 
  Sun, 
  Moon, 
  Bell, 
  Lock, 
  Globe, 
  Mail, 
  Shield,
  Trash2,
  Download,
  Upload
} from 'lucide-react';
import { useTheme } from '@contexts/ThemeContext';
import { Card, Button, Input, Select, Badge } from '@components/common';
import { clearStorage } from '@utils/storage';
import { downloadJSON } from '@utils/helpers';
import { getAllProjects } from '@services/project.service';
import { getAllTasks } from '@services/task.service';
import toast from 'react-hot-toast';

const Settings = () => {
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    taskAssigned: true,
    taskCompleted: true,
    deadlineReminder: true,
  });

  const handleNotificationToggle = (key) => {
    setNotifications({
      ...notifications,
      [key]: !notifications[key],
    });
    toast.success('Notification settings updated');
  };

  const handleExportData = () => {
    const projects = getAllProjects();
    const tasks = getAllTasks();
    const exportData = {
      exportDate: new Date().toISOString(),
      projects,
      tasks,
    };
    downloadJSON(exportData, `taskflow-export-${new Date().toISOString().split('T')[0]}.json`);
    toast.success('Data exported successfully');
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      clearStorage();
      toast.success('All data cleared');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your application preferences and settings
        </p>
      </div>

      {/* Appearance */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
            {theme === 'dark' ? (
              <Moon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            ) : (
              <Sun className="w-5 h-5 text-primary-600 dark:text-primary-400" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Appearance
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Customize how TaskFlow Pro looks
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                Theme
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Choose your preferred color theme
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className={`
                relative w-14 h-7 rounded-full transition-colors duration-200
                ${theme === 'dark' ? 'bg-primary-600' : 'bg-gray-300'}
              `}
            >
              <div
                className={`
                  absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md
                  transition-transform duration-200
                  ${theme === 'dark' ? 'translate-x-7' : 'translate-x-0'}
                `}
              />
            </button>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              Current theme: <Badge variant={theme === 'dark' ? 'primary' : 'secondary'}>
                {theme === 'dark' ? 'Dark' : 'Light'}
              </Badge>
            </p>
          </div>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <Bell className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Notifications
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Configure your notification preferences
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { key: 'email', label: 'Email Notifications', desc: 'Receive notifications via email' },
            { key: 'push', label: 'Push Notifications', desc: 'Receive browser push notifications' },
            { key: 'taskAssigned', label: 'Task Assigned', desc: 'Notify when a task is assigned to you' },
            { key: 'taskCompleted', label: 'Task Completed', desc: 'Notify when a task is completed' },
            { key: 'deadlineReminder', label: 'Deadline Reminders', desc: 'Remind me of upcoming deadlines' },
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">
                  {item.label}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {item.desc}
                </p>
              </div>
              <button
                onClick={() => handleNotificationToggle(item.key)}
                className={`
                  relative w-14 h-7 rounded-full transition-colors duration-200
                  ${notifications[item.key] ? 'bg-primary-600' : 'bg-gray-300'}
                `}
              >
                <div
                  className={`
                    absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md
                    transition-transform duration-200
                    ${notifications[item.key] ? 'translate-x-7' : 'translate-x-0'}
                  `}
                />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Privacy & Security */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <Shield className="w-5 h-5 text-orange-600 dark:text-orange-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Privacy & Security
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Manage your account security
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="font-medium text-gray-900 dark:text-white mb-2">
              Change Password
            </p>
            <Button variant="secondary" size="sm" leftIcon={<Lock className="w-4 h-4" />}>
              Update Password
            </Button>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="font-medium text-gray-900 dark:text-white mb-2">
              Two-Factor Authentication
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Add an extra layer of security to your account
            </p>
            <Button variant="primary" size="sm" leftIcon={<Shield className="w-4 h-4" />}>
              Enable 2FA
            </Button>
          </div>
        </div>
      </Card>

      {/* Language & Region */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Language & Region
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Set your language and timezone
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <Select
            label="Language"
            options={[
              { value: 'en', label: 'English' },
              { value: 'es', label: 'Spanish' },
              { value: 'fr', label: 'French' },
              { value: 'de', label: 'German' },
            ]}
            defaultValue="en"
          />

          <Select
            label="Timezone"
            options={[
              { value: 'utc', label: 'UTC' },
              { value: 'est', label: 'Eastern Time (ET)' },
              { value: 'pst', label: 'Pacific Time (PT)' },
              { value: 'cet', label: 'Central European Time (CET)' },
            ]}
            defaultValue="utc"
          />
        </div>
      </Card>

      {/* Data Management */}
      <Card>
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <Download className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Data Management
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Export or clear your data
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <p className="font-medium text-gray-900 dark:text-white mb-2">
              Export Data
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Download all your projects and tasks as JSON
            </p>
            <Button 
              variant="primary" 
              size="sm" 
              leftIcon={<Download className="w-4 h-4" />}
              onClick={handleExportData}
            >
              Export All Data
            </Button>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <p className="font-medium text-gray-900 dark:text-white mb-2">
              Clear All Data
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Permanently delete all your data. This action cannot be undone.
            </p>
            <Button 
              variant="danger" 
              size="sm" 
              leftIcon={<Trash2 className="w-4 h-4" />}
              onClick={handleClearData}
            >
              Clear All Data
            </Button>
          </div>
        </div>
      </Card>

      {/* About */}
      <Card>
        <div className="text-center py-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            TaskFlow Pro v1.0.0
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
            © 2024 TaskFlow Pro. All rights reserved.
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Settings;