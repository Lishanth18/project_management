import { useAuth } from '@contexts/AuthContext';
import { ROLES } from '@config/constants';

/**
 * Role-Based Access Control Component
 * Show/hide content based on user roles
 */
const RoleBasedAccess = ({ 
  children, 
  roles = [], 
  fallback = null,
  requireAll = false 
}) => {
  const { user, hasRole, hasAnyRole } = useAuth();

  if (!user) {
    return fallback;
  }

  // If no roles specified, show to all authenticated users
  if (roles.length === 0) {
    return children;
  }

  // Check if user has required role(s)
  const hasAccess = requireAll
    ? roles.every(role => hasRole(role))
    : hasAnyRole(roles);

  return hasAccess ? children : fallback;
};

/**
 * Admin Only - 
 */
export const AdminOnly = ({ children, fallback = null }) => {
  return (
    <RoleBasedAccess roles={[ROLES.ADMIN]} fallback={fallback}>
      {children}
    </RoleBasedAccess>
  );
};

/**
 * Manager Only - 
 */
export const ManagerOnly = ({ children, fallback = null }) => {
  return (
    <RoleBasedAccess roles={[ROLES.MANAGER]} fallback={fallback}>
      {children}
    </RoleBasedAccess>
  );
};

/**
 * Admin or Manager - 
 */
export const AdminOrManager = ({ children, fallback = null }) => {
  return (
    <RoleBasedAccess roles={[ROLES.ADMIN, ROLES.MANAGER]} fallback={fallback}>
      {children}
    </RoleBasedAccess>
  );
};

/**
 * Member Access -
 */
export const MemberAccess = ({ children, fallback = null }) => {
  return (
    <RoleBasedAccess 
      roles={[ROLES.ADMIN, ROLES.MANAGER, ROLES.MEMBER]} 
      fallback={fallback}
    >
      {children}
    </RoleBasedAccess>
  );
};

/**
 * Hide from Viewer - 
 */
export const HideFromViewer = ({ children }) => {
  const { user } = useAuth();
  
  if (!user || user.role === ROLES.VIEWER) {
    return null;
  }
  
  return children;
};

/**
 * Viewer Only -
 */
export const ViewerOnly = ({ children, fallback = null }) => {
  return (
    <RoleBasedAccess roles={[ROLES.VIEWER]} fallback={fallback}>
      {children}
    </RoleBasedAccess>
  );
};

/**
 * Show to All Except - 
 */
export const ExceptRoles = ({ children, roles = [], fallback = null }) => {
  const { user, hasAnyRole } = useAuth();
  
  if (!user) return fallback;
  
  // If user has any of the excluded roles, don't show
  if (hasAnyRole(roles)) {
    return fallback;
  }
  
  return children;
};

export default RoleBasedAccess;