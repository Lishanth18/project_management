import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Users, 
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Eye
} from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { usePermissions } from '@hooks';
import { ROUTES } from '@config/constants';

const Sidebar = () => {
  const { sidebarOpen, toggleSidebar } = useApp();
  const permissions = usePermissions();

  // Define all navigation items with permissions
  const allNavItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: ROUTES.DASHBOARD,
      show: true, // Everyone can access dashboard
    },
    {
      name: 'Projects',
      icon: FolderKanban,
      path: ROUTES.PROJECTS,
      show: permissions.canViewProject(), // Everyone
    },
    {
      name: 'Tasks',
      icon: CheckSquare,
      path: ROUTES.TASKS,
      show: permissions.canViewTask(), // Everyone
    },
    {
      name: 'Team',
      icon: Users,
      path: ROUTES.TEAM,
      show: !permissions.isViewer() && permissions.canViewUsers(), // Hide from Viewer
    },
    {
      name: 'Reports',
      icon: BarChart3,
      path: ROUTES.REPORTS,
      show: permissions.canViewReports(), // Admin & Manager only
    },
  ];

  // Filter nav items based on permissions
  const navItems = allNavItems.filter(item => item.show);

  return (
    <>
      {/* Sidebar - Sticky position, doesn't scroll with content */}
      <aside
        className={`
          sticky top-16 left-0
          self-start
          flex-shrink-0
          transition-all duration-300 ease-in-out
          bg-white dark:bg-gray-800 
          border-r border-gray-200 dark:border-gray-700
          overflow-hidden
          ${sidebarOpen ? 'w-64' : 'w-0'}
        `}
        style={{ height: 'calc(100vh - 4rem)' }}
      >
        <div className="h-full flex flex-col w-64">
          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto custom-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                      isActive
                        ? 'text-primary-700 dark:text-primary-400 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/30 shadow-sm border-l-4 border-primary-500'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-primary-50 hover:to-primary-100 dark:hover:from-primary-900/20 dark:hover:to-primary-800/30 hover:text-primary-700 dark:hover:text-primary-400 hover:shadow-sm hover:scale-[1.02] hover:border-l-4 hover:border-primary-500'
                    }`
                  }
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 transition-all duration-200 ${
                    'group-hover:scale-110 group-hover:text-primary-600 dark:group-hover:text-primary-400'
                  }`} />
                  <span className="group-hover:translate-x-1 transition-transform duration-200">{item.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Footer - Access Level Info */}
          <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <div className="text-xs space-y-1">
              <p className="text-gray-500 dark:text-gray-400 text-center">
                TaskFlow Pro v1.0.0
              </p>
              {permissions.isViewer() && (
                <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-gray-400">
                  <Eye className="w-3 h-3" />
                  <span>Read-only Access</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Sidebar Toggle Button - Chevron Icon (Fixed) */}
      <button
        onClick={toggleSidebar}
        className={`
          fixed top-20 z-50 
          bg-primary-500 dark:bg-primary-600 
          text-white
          rounded-r-lg shadow-lg
          p-2.5 transition-all duration-300 ease-in-out
          hover:bg-primary-600 dark:hover:bg-primary-700
          hover:shadow-xl
          hover:scale-105
          ${sidebarOpen ? 'left-64' : 'left-0'}
        `}
        aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        {sidebarOpen ? (
          <ChevronLeft className="w-5 h-5" />
        ) : (
          <ChevronRight className="w-5 h-5" />
        )}
      </button>
    </>
  );
};

export default Sidebar;