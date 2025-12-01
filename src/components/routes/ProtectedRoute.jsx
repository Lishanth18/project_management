import { Navigate } from 'react-router-dom';
import { useAuth } from '@contexts/AuthContext';
import { ROUTES } from '@config/constants';
import { Loading } from '@components/common';

/**
 * Protected Route Component
 * Redirects to login if not authenticated
 * Optionally checks for required roles
 */
const ProtectedRoute = ({ children, roles = [], redirectTo = ROUTES.LOGIN }) => {
  const { isAuthenticated, isLoading, user, hasAnyRole } = useAuth();

  // Show loading while checking authentication
  if (isLoading) {
    return <Loading fullScreen text="Loading..." />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  // Check if user has required role
  if (roles.length > 0 && !hasAnyRole(roles)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Access Denied
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            You don't have permission to access this page.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Your role: <span className="font-semibold">{user?.role}</span>
          </p>
          <button
            onClick={() => window.history.back()}
            className="mt-6 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

// ...............



// import { useKeycloak } from "@react-keycloak/web";
// import { Navigate } from "react-router-dom";

// export default function ProtectedRoute({ children, requiredRole }) {
//   const { keycloak, initialized } = useKeycloak();

//   if (!initialized) return <p>Loading...</p>;

//   if (!keycloak.authenticated) {
//     keycloak.login();
//     return null;
//   }

//   // If a specific role is required, check for it
//   if (requiredRole) {
//     const roles = keycloak.tokenParsed?.realm_access?.roles || [];
    
//     if (!roles.includes(requiredRole)) {
//       // User doesn't have the required role, redirect to home
//       return <Navigate to="/" replace />;
//     }
//   }

//   return children;
// }