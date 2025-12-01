import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@components/layout';
import ProtectedRoute from './ProtectedRoute';
import Login from '@pages/Login';
import Dashboard from '@pages/Dashboard';
import ProjectList from '@pages/ProjectList';
import ProjectDetail from '@pages/ProjectDetail';
import ProjectDashboard from '@pages/ProjectDashboard';
import TaskList from '@pages/TaskList';
import TaskDetail from '@pages/TaskDetail';
import Team from '@pages/Team';
import Reports from '@pages/Reports';
import Profile from '@pages/Profile';
import Settings from '@pages/Settings';
import { ROUTES, ROLES } from '@config/constants';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path={ROUTES.LOGIN} element={<Login />} />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* Redirect root to dashboard */}
        <Route index element={<Navigate to={ROUTES.DASHBOARD} replace />} />

        {/* Dashboard */}
        <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />

        {/* Projects */}
        <Route path={ROUTES.PROJECTS} element={<ProjectList />} />
        
        {/* IMPORTANT: More specific route first */}
        <Route path="/projects/:id/detail" element={<ProjectDetail />} />
        
        {/* Project Dashboard - General route */}
        <Route path="/projects/:id" element={<ProjectDashboard />} />

        {/* Tasks */}
        <Route path={ROUTES.TASKS} element={<TaskList />} />
        <Route path={`${ROUTES.TASKS}/:id`} element={<TaskDetail />} />

        {/* Team */}
        <Route path={ROUTES.TEAM} element={<Team />} />

        {/* Reports (Admin/Manager only) */}
        <Route
          path={ROUTES.REPORTS}
          element={
            <ProtectedRoute requiredRoles={[ROLES.ADMIN, ROLES.MANAGER]}>
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Profile & Settings */}
        <Route path={ROUTES.PROFILE} element={<Profile />} />
        <Route path={ROUTES.SETTINGS} element={<Settings />} />
      </Route>

      {/* 404 Not Found */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
            <p className="text-xl text-gray-600 dark:text-gray-400">Page not found</p>
          </div>
        </div>
      } />
    </Routes>
  );
};

export default AppRoutes;