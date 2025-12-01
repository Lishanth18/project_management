// src/config/constants.js
// Application Constants

export const APP_NAME = 'TaskFlow Pro';
export const APP_VERSION = '1.0.0';

// User Roles with Descriptions
export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  MEMBER: 'member',
  VIEWER: 'viewer',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Administrator',
  [ROLES.MANAGER]: 'Manager',
  [ROLES.MEMBER]: 'Member',
  [ROLES.VIEWER]: 'Viewer',
};

export const ROLE_DESCRIPTIONS = {
  [ROLES.ADMIN]: 'Full system access with ability to manage users, projects, and global settings',
  [ROLES.MANAGER]: 'Can create and manage projects, assign tasks, and view reports',
  [ROLES.MEMBER]: 'Can create and manage assigned tasks, comment, and log work',
  [ROLES.VIEWER]: 'Read-only access to view projects, tasks, and reports',
};

// Role Permissions
export const PERMISSIONS = {
  // Project Permissions
  CREATE_PROJECT: 'create_project',
  EDIT_PROJECT: 'edit_project',
  DELETE_PROJECT: 'delete_project',
  VIEW_PROJECT: 'view_project',
  MANAGE_PROJECT_MEMBERS: 'manage_project_members',
  
  // Task Permissions
  CREATE_TASK: 'create_task',
  EDIT_TASK: 'edit_task',
  DELETE_TASK: 'delete_task',
  VIEW_TASK: 'view_task',
  ASSIGN_TASK: 'assign_task',
  TRANSITION_TASK: 'transition_task',
  
  // Comment Permissions
  ADD_COMMENT: 'add_comment',
  EDIT_OWN_COMMENT: 'edit_own_comment',
  DELETE_OWN_COMMENT: 'delete_own_comment',
  DELETE_ANY_COMMENT: 'delete_any_comment',
  
  // User Management
  MANAGE_USERS: 'manage_users',
  VIEW_USERS: 'view_users',
  
  // Reporting
  VIEW_REPORTS: 'view_reports',
  EXPORT_DATA: 'export_data',
  
  // System
  MANAGE_SETTINGS: 'manage_settings',
};

// Role-Permission Mapping
export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: [
    // All permissions
    PERMISSIONS.CREATE_PROJECT,
    PERMISSIONS.EDIT_PROJECT,
    PERMISSIONS.DELETE_PROJECT,
    PERMISSIONS.VIEW_PROJECT,
    PERMISSIONS.MANAGE_PROJECT_MEMBERS,
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.EDIT_TASK,
    PERMISSIONS.DELETE_TASK,
    PERMISSIONS.VIEW_TASK,
    PERMISSIONS.ASSIGN_TASK,
    PERMISSIONS.TRANSITION_TASK,
    PERMISSIONS.ADD_COMMENT,
    PERMISSIONS.EDIT_OWN_COMMENT,
    PERMISSIONS.DELETE_OWN_COMMENT,
    PERMISSIONS.DELETE_ANY_COMMENT,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_DATA,
    PERMISSIONS.MANAGE_SETTINGS,
  ],
  [ROLES.MANAGER]: [
    PERMISSIONS.CREATE_PROJECT,
    PERMISSIONS.EDIT_PROJECT,
    PERMISSIONS.VIEW_PROJECT,
    PERMISSIONS.MANAGE_PROJECT_MEMBERS,
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.EDIT_TASK,
    PERMISSIONS.DELETE_TASK,
    PERMISSIONS.VIEW_TASK,
    PERMISSIONS.ASSIGN_TASK,
    PERMISSIONS.TRANSITION_TASK,
    PERMISSIONS.ADD_COMMENT,
    PERMISSIONS.EDIT_OWN_COMMENT,
    PERMISSIONS.DELETE_OWN_COMMENT,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_REPORTS,
    PERMISSIONS.EXPORT_DATA,
  ],
  [ROLES.MEMBER]: [
    PERMISSIONS.VIEW_PROJECT,
    PERMISSIONS.CREATE_TASK,
    PERMISSIONS.EDIT_TASK,
    PERMISSIONS.VIEW_TASK,
    PERMISSIONS.TRANSITION_TASK,
    PERMISSIONS.ADD_COMMENT,
    PERMISSIONS.EDIT_OWN_COMMENT,
    PERMISSIONS.DELETE_OWN_COMMENT,
    PERMISSIONS.VIEW_USERS,
  ],
  [ROLES.VIEWER]: [
    PERMISSIONS.VIEW_PROJECT,
    PERMISSIONS.VIEW_TASK,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_REPORTS,
  ],
};

// Task Status
export const TASK_STATUS = {
  BACKLOG: 'backlog',
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  DONE: 'done',
};

export const TASK_STATUS_LABELS = {
  [TASK_STATUS.BACKLOG]: 'Backlog',
  [TASK_STATUS.TODO]: 'To Do',
  [TASK_STATUS.IN_PROGRESS]: 'In Progress',
  [TASK_STATUS.IN_REVIEW]: 'In Review',
  [TASK_STATUS.DONE]: 'Done',
};

// Priority Levels
export const PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
};

export const PRIORITY_LABELS = {
  [PRIORITY.LOW]: 'Low',
  [PRIORITY.MEDIUM]: 'Medium',
  [PRIORITY.HIGH]: 'High',
  [PRIORITY.URGENT]: 'Urgent',
};

export const PRIORITY_COLORS = {
  [PRIORITY.LOW]: 'text-gray-600 bg-gray-100 dark:bg-gray-700',
  [PRIORITY.MEDIUM]: 'text-blue-600 bg-blue-100 dark:bg-blue-900',
  [PRIORITY.HIGH]: 'text-orange-600 bg-orange-100 dark:bg-orange-900',
  [PRIORITY.URGENT]: 'text-red-600 bg-red-100 dark:bg-red-900',
};

// Project Status
export const PROJECT_STATUS = {
  ACTIVE: 'active',
  ON_HOLD: 'on_hold',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
};

export const PROJECT_STATUS_LABELS = {
  [PROJECT_STATUS.ACTIVE]: 'Active',
  [PROJECT_STATUS.ON_HOLD]: 'On Hold',
  [PROJECT_STATUS.COMPLETED]: 'Completed',
  [PROJECT_STATUS.ARCHIVED]: 'Archived',
};

// Local Storage Keys
export const STORAGE_KEYS = {
  PROJECTS: 'taskflow_projects',
  TASKS: 'taskflow_tasks',
  USERS: 'taskflow_users',
  THEME: 'taskflow_theme',
  AUTH_TOKEN: 'taskflow_auth_token',
  CURRENT_USER: 'taskflow_current_user',
};

// Date Formats
export const DATE_FORMAT = 'MMM dd, yyyy';
export const DATETIME_FORMAT = 'MMM dd, yyyy HH:mm';
export const TIME_FORMAT = 'HH:mm';

// Pagination
export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

// Notification Types
export const NOTIFICATION_TYPE = {
  TASK_ASSIGNED: 'task_assigned',
  TASK_COMPLETED: 'task_completed',
  DEADLINE_APPROACHING: 'deadline_approaching',
  MENTION: 'mention',
  COMMENT: 'comment',
};

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  PROJECT_DETAIL: '/projects/:id',
  PROJECT_CREATE: '/projects/new',
  TASKS: '/tasks',
  TASK_DETAIL: '/tasks/:id',
  TASK_CREATE: '/tasks/new',
  KANBAN: '/kanban',
  TEAM: '/team',
  REPORTS: '/reports',
  PROFILE: '/profile',
  SETTINGS: '/settings',
};

/**
 * Check if user has permission
 * @param {string} userRole - User's role
 * @param {string} permission - Permission to check
 * @returns {boolean}
 */
export const hasPermission = (userRole, permission) => {
  const rolePermissions = ROLE_PERMISSIONS[userRole] || [];
  return rolePermissions.includes(permission);
};