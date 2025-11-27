import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderKanban, 
  CheckSquare, 
  Trello, 
  Users, 
  BarChart3
} from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { ROUTES } from '@config/constants';

const Sidebar = () => {
  const { sidebarOpen } = useApp();

  const navItems = [
    {
      name: 'Dashboard',
      icon: LayoutDashboard,
      path: ROUTES.DASHBOARD,
    },
    {
      name: 'Projects',
      icon: FolderKanban,
      path: ROUTES.PROJECTS,
    },
    {
      name: 'Kanban',
      icon: Trello,
      path: ROUTES.KANBAN,
    },
    {
      name: 'Reports',
      icon: BarChart3,
      path: ROUTES.REPORTS,
    },
    {
      name: 'Tasks',
      icon: CheckSquare,
      path: ROUTES.TASKS,
    },
    {
      name: 'Team',
      icon: Users,
      path: ROUTES.TEAM,
    },
  ];

  return (
    <aside
      className={`
        fixed top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64
        transition-transform duration-300 ease-in-out
        bg-white dark:bg-gray-800 
        border-r border-gray-200 dark:border-gray-700
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
    >
      <div className="h-full flex flex-col py-6">
        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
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
      </div>
    </aside>
  );
};

export default Sidebar;