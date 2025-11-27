import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from '@components/layout';
import ProtectedRoute from './ProtectedRoute';
import Login from '@pages/Login';
import Dashboard from '@pages/Dashboard';
import ProjectList from '@pages/ProjectList';
import ProjectDetail from '@pages/ProjectDetail';
import TaskList from '@pages/TaskList';
import TaskDetail from '@pages/TaskDetail';
import KanbanBoard from '@pages/KanbanBoard';
import Team from '@pages/Team';
import Reports from '@pages/Reports';
import { ROUTES, ROLES } from '@config/constants';

// Placeholder components for pages we'll build next
const Profile = () => <div className="text-2xl font-bold">Profile (Coming Soon)</div>;
const Settings = () => <div className="text-2xl font-bold">Settings (Coming Soon)</div>;
const NotFound = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
      <p className="text-xl text-gray-600 dark:text-gray-400">Page not found</p>
    </div>
  </div>
);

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
        <Route path={`${ROUTES.PROJECTS}/:id`} element={<ProjectDetail />} />

        {/* Tasks */}
        <Route path={ROUTES.TASKS} element={<TaskList />} />
        <Route path={`${ROUTES.TASKS}/:id`} element={<TaskDetail />} />

        {/* Kanban */}
        <Route path={ROUTES.KANBAN} element={<KanbanBoard />} />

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
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;