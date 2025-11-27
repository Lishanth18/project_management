import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useApp } from '@contexts/AppContext';

const Layout = () => {
  const { sidebarOpen } = useApp();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navbar - Fixed at top */}
      <Navbar />

      <div className="flex pt-16">
        {/* Sidebar - Fixed position */}
        <Sidebar />

        {/* Main Content - Adjusts based on sidebar state */}
        <main
          className={`
            flex-1 transition-all duration-300
            ${sidebarOpen ? 'ml-64' : 'ml-0'}
          `}
        >
          <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;