// src/hooks/userPermission.js
import { useAuth } from '@contexts/AuthContext';
import { ROLE_PERMISSIONS, PERMISSIONS, ROLES } from '@config/constants';

/**
 * Custom hook for checking user permissions
 */
export const usePermissions = () => {
  const { user } = useAuth();

  /**
   * Check if user has a specific permission
   */
  const hasPermission = (permission) => {
    if (!user) return false;
    
    const userPermissions = ROLE_PERMISSIONS[user.role] || [];
    return userPermissions.includes(permission);
  };

  /**
   * Check if user has any of the specified permissions
   */
  const hasAnyPermission = (permissions) => {
    if (!user) return false;
    
    return permissions.some(permission => hasPermission(permission));
  };

  /**
   * Check if user has all of the specified permissions
   */
  const hasAllPermissions = (permissions) => {
    if (!user) return false;
    
    return permissions.every(permission => hasPermission(permission));
  };

  /**
   * Check if user can perform action on resource
   */
  const canPerform = (action, resource = {}) => {
    if (!user) return false;

    // Admin can do everything
    if (user.role === ROLES.ADMIN) {
      return true;
    }

    // Check basic permission
    if (!hasPermission(action)) {
      return false;
    }

    // For edit/delete own content, check ownership
    if (action === PERMISSIONS.EDIT_OWN_COMMENT || 
        action === PERMISSIONS.DELETE_OWN_COMMENT) {
      return resource.userId === user.id || resource.createdBy === user.id;
    }

    return true;
  };

  // Project permissions
  const canCreateProject = () => hasPermission(PERMISSIONS.CREATE_PROJECT);
  const canEditProject = (project = {}) => {
    if (user?.role === ROLES.ADMIN) return true;
    if (user?.role === ROLES.MANAGER) {
      return project.createdBy === user?.id || project.managerId === user?.id;
    }
    return false;
  };
  const canDeleteProject = () => hasPermission(PERMISSIONS.DELETE_PROJECT);
  const canViewProject = () => hasPermission(PERMISSIONS.VIEW_PROJECT);
  const canManageProjectMembers = () => hasPermission(PERMISSIONS.MANAGE_PROJECT_MEMBERS);

  // Task permissions
  const canCreateTask = () => hasPermission(PERMISSIONS.CREATE_TASK);
  const canEditTask = (task = {}) => {
    if (user?.role === ROLES.ADMIN) return true;
    if (user?.role === ROLES.MANAGER) return true;
    if (user?.role === ROLES.MEMBER) {
      return task.createdBy === user?.id || task.assigneeId === user?.id;
    }
    return false;
  };
  const canDeleteTask = () => hasPermission(PERMISSIONS.DELETE_TASK);
  const canViewTask = () => hasPermission(PERMISSIONS.VIEW_TASK);
  const canAssignTask = () => hasPermission(PERMISSIONS.ASSIGN_TASK);
  const canTransitionTask = (task = {}) => {
    if (user?.role === ROLES.ADMIN) return true;
    if (user?.role === ROLES.MANAGER) return true;
    if (user?.role === ROLES.MEMBER) {
      return task.assigneeId === user?.id;
    }
    return false;
  };

  // Comment permissions
  const canAddComment = () => hasPermission(PERMISSIONS.ADD_COMMENT);
  const canEditOwnComment = (comment) => {
    return hasPermission(PERMISSIONS.EDIT_OWN_COMMENT) && 
           comment.userId === user?.id;
  };
  const canDeleteOwnComment = (comment) => {
    return hasPermission(PERMISSIONS.DELETE_OWN_COMMENT) && 
           comment.userId === user?.id;
  };
  const canDeleteAnyComment = () => hasPermission(PERMISSIONS.DELETE_ANY_COMMENT);

  // User management permissions
  const canManageUsers = () => hasPermission(PERMISSIONS.MANAGE_USERS);
  const canViewUsers = () => hasPermission(PERMISSIONS.VIEW_USERS);

  // Reporting permissions
  const canViewReports = () => hasPermission(PERMISSIONS.VIEW_REPORTS);
  const canExportData = () => hasPermission(PERMISSIONS.EXPORT_DATA);

  // System permissions
  const canManageSettings = () => hasPermission(PERMISSIONS.MANAGE_SETTINGS);

  // Role checks
  const isAdmin = () => user?.role === ROLES.ADMIN;
  const isManager = () => user?.role === ROLES.MANAGER;
  const isMember = () => user?.role === ROLES.MEMBER;
  const isViewer = () => user?.role === ROLES.VIEWER;

  // Dashboard access
  const dashboardAccess = {
    viewFullMetrics: isAdmin() || isManager(),
    viewLimitedMetrics: isMember(),
    viewBasicMetrics: isViewer(),
    viewTeamActivity: !isViewer(),
    viewPersonalTasks: true,
  };

  // Navigation access
  const navigationAccess = {
    dashboard: true,
    projects: true,
    tasks: true,
    team: canViewUsers() && !isViewer(), // Hide Team from Viewer
    reports: canViewReports(),
    settings: canManageSettings(),
  };

  // Action buttons access
  const actionButtonsAccess = {
    newProject: canCreateProject(),
    newTask: canCreateTask(),
    assignTask: canAssignTask(),
    editProject: canEditProject(),
    deleteProject: canDeleteProject(),
    manageTeam: canManageProjectMembers(),
    exportData: canExportData(),
  };

  return {
    user, // Expose user object
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canPerform,
    canCreateProject,
    canEditProject,
    canDeleteProject,
    canViewProject,
    canManageProjectMembers,
    canCreateTask,
    canEditTask,
    canDeleteTask,
    canViewTask,
    canAssignTask,
    canTransitionTask,
    canAddComment,
    canEditOwnComment,
    canDeleteOwnComment,
    canDeleteAnyComment,
    canManageUsers,
    canViewUsers,
    canViewReports,
    canExportData,
    canManageSettings,
    isAdmin,
    isManager,
    isMember,
    isViewer,
    dashboardAccess,
    navigationAccess,
    actionButtonsAccess,
  };
};

export default usePermissions;