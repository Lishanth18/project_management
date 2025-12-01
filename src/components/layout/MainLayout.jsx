import { Outlet } from 'react-router-dom';
import { useApp } from '@contexts/AppContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

const MainLayout = () => {
  const { sidebarOpen } = useApp();

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Navbar - Fixed at top, never scrolls */}
      <div className="flex-shrink-0">
        <Navbar />
      </div>

      {/* Content wrapper - Sidebar + Main content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Sticky, doesn't scroll with content but pushes content */}
        <Sidebar />

        {/* Main content - Scrolls and adjusts width based on sidebar */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-4 sm:p-6 lg:p-8 w-full">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;