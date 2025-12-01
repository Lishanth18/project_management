import { useNavigate } from 'react-router-dom';
import { Search, Plus, Shield } from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { usePermissions } from '@hooks';
import { Input, Button, Dropdown, DropdownItem } from '@components/common';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from './NotificationCenter';
import UserMenu from './UserMenu';
import { APP_NAME, ROUTES } from '@config/constants';

const Navbar = () => {
  const { sidebarOpen } = useApp();
  const navigate = useNavigate();
  const permissions = usePermissions();

  const handleLogoClick = () => {
    navigate(ROUTES.DASHBOARD);
  };

  // Quick create actions based on permissions
  const quickCreateActions = [
    {
      label: 'New Project',
      icon: <Plus className="w-4 h-4" />,
      onClick: () => navigate(ROUTES.PROJECT_CREATE),
      show: permissions.canCreateProject(),
    },
    {
      label: 'New Task',
      icon: <Plus className="w-4 h-4" />,
      onClick: () => navigate(ROUTES.TASK_CREATE),
      show: permissions.canCreateTask(),
    },
  ].filter(action => action.show);

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Left Section - Logo */}
          <div className="flex items-center gap-4">
            <div 
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity" 
              onClick={handleLogoClick}
              title="Go to Dashboard"
            >
              <Shield className="w-8 h-8 text-primary-600 dark:text-primary-400" />
              <span className="hidden sm:block text-xl font-bold text-gray-900 dark:text-white">
                {APP_NAME}
              </span>
            </div>

            {/* Role Badge */}
            {permissions.isAdmin() && (
              <span className="hidden md:block px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-medium rounded">
                ADMIN
              </span>
            )}
            {permissions.isManager() && (
              <span className="hidden md:block px-2 py-1 bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 text-xs font-medium rounded">
                MANAGER
              </span>
            )}
          </div>

          {/* Center Section - Search Bar */}
          <div className="hidden md:flex flex-1 justify-center max-w-2xl mx-auto">
            <div className="relative w-full">
              <Input
                placeholder="Search projects, tasks..."
                containerClassName="mb-0"
              />
              <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Search Icon (Mobile) */}
            <button className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Search className="w-5 h-5" />
            </button>

            {/* Quick Create Dropdown - Only show if user has create permissions */}
            {quickCreateActions.length > 0 && (
              <Dropdown
                trigger={
                  <Button variant="primary" size="sm" className="hidden sm:flex">
                    <Plus className="w-4 h-4 mr-1" />
                    Create
                  </Button>
                }
                align="right"
              >
                {quickCreateActions.map((action, index) => (
                  <DropdownItem
                    key={index}
                    icon={action.icon}
                    onClick={action.onClick}
                  >
                    {action.label}
                  </DropdownItem>
                ))}
              </Dropdown>
            )}

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            {/* <NotificationCenter /> */}

            {/* User Menu */}
            <UserMenu />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;