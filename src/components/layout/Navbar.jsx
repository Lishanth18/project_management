import { useNavigate } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { Input } from '@components/common';
import ThemeToggle from './ThemeToggle';
import NotificationCenter from './NotificationCenter';
import UserMenu from './UserMenu';
import { APP_NAME, ROUTES } from '@config/constants';

const Navbar = () => {
  const { sidebarOpen, toggleSidebar } = useApp();
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <nav className="sticky top-0 z-40 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left Section */}
          <div className="flex items-center gap-4 flex-1">
            {/* Sidebar Toggle - Now visible on all screen sizes */}
            <button
              onClick={toggleSidebar}
              className="p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            {/* Logo */}
            <div 
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity" 
              onClick={handleLogoClick}
              title="Go to Dashboard"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="hidden sm:block text-xl font-bold text-gray-900 dark:text-white">
                {APP_NAME}
              </span>
            </div>

            {/* Search Bar */}
            <div className="hidden md:block flex-1 max-w-md ">
              <Input
                placeholder="Search projects, tasks..."
                leftIcon={<Search className="w-4 h-4" />}
                containerClassName="mb-0"
              />
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Search Icon (Mobile) */}
            <button className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <Search className="w-5 h-5" />
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notifications */}
            <NotificationCenter />

            {/* User Menu */}
            <UserMenu />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;