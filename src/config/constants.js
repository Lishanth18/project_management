// Application Constants

export const APP_NAME = 'TaskFlow Pro';
export const APP_VERSION = '1.0.0';

// User Roles
export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  MEMBER: 'member',
  VIEWER: 'viewer',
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