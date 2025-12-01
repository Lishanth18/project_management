import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Settings, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '@contexts/AuthContext';
import { useClickOutside } from '@hooks';
import { Badge } from '@components/common';
import { ROUTES } from '@config/constants';

const UserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const dropdownRef = useRef(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Load profile image from localStorage and listen for changes
  useEffect(() => {
    const loadProfileImage = () => {
      const currentUser = JSON.parse(localStorage.getItem('taskflow_current_user') || '{}');
      if (currentUser.avatar) {
        setProfileImage(currentUser.avatar);
      } else {
        setProfileImage(null);
      }
    };

    // Load initially
    loadProfileImage();

    // Listen for storage changes (from other tabs/windows)
    window.addEventListener('storage', loadProfileImage);

    // Listen for custom event (from same tab)
    window.addEventListener('profileImageUpdated', loadProfileImage);

    return () => {
      window.removeEventListener('storage', loadProfileImage);
      window.removeEventListener('profileImageUpdated', loadProfileImage);
    };
  }, []);

  // Also reload when location changes (navigation between pages)
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('taskflow_current_user') || '{}');
    if (currentUser.avatar) {
      setProfileImage(currentUser.avatar);
    } else {
      setProfileImage(null);
    }
  }, [location.pathname]);

  useClickOutside(dropdownRef, () => setIsOpen(false));

  const handleLogout = async () => {
    try {
      await logout();
      navigate(ROUTES.LOGIN);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const menuItems = [
    {
      icon: User,
      label: 'Profile',
      onClick: () => {
        navigate(ROUTES.PROFILE);
        setIsOpen(false);
      },
    },
    {
      icon: Settings,
      label: 'Settings',
      onClick: () => {
        navigate(ROUTES.SETTINGS);
        setIsOpen(false);
      },
    },
  ];

  if (!user) return null;

  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors duration-200"
      >
        {/* Avatar */}
        <div className="relative">
          {profileImage ? (
            <img
              src={profileImage}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover border-2 border-green-500"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-sm border-2 border-green-500">
              {getInitials(user.name)}
            </div>
          )}
          {/* Online status indicator */}
          <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
        </div>

        <div className="hidden md:block text-left">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {user.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {user.role}
          </p>
        </div>
        <ChevronDown className="w-4 h-4 text-gray-500 dark:text-gray-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 animate-fade-in">
          {/* User Info */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <div className="relative">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={user.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-green-500"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold text-lg border-2 border-green-500">
                    {getInitials(user.name)}
                  </div>
                )}
                {/* Online status indicator */}
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {user.email}
                </p>
                <Badge variant="primary" size="sm" className="mt-1">
                  {user.role}
                </Badge>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Logout */}
          <div className="border-t border-gray-200 dark:border-gray-700 py-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;