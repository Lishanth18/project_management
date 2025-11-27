import { STORAGE_KEYS, ROLES } from '@config/constants';
import { getFromStorage, setToStorage } from '@utils/storage';
import { generateId } from '@utils/helpers';

/**
 * Initialize mock users (for development)
 */
export const initializeMockUsers = () => {
  const existingUsers = getFromStorage(STORAGE_KEYS.USERS, []);
  
  if (existingUsers.length === 0) {
    const mockUsers = [
      {
        id: 'user-1',
        username: 'admin',
        email: 'admin@taskflow.com',
        name: 'Admin User',
        role: ROLES.ADMIN,
        avatar: null,
        bio: 'System Administrator',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-2',
        username: 'manager',
        email: 'manager@taskflow.com',
        name: 'Project Manager',
        role: ROLES.MANAGER,
        avatar: null,
        bio: 'Managing multiple projects',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-3',
        username: 'developer1',
        email: 'dev1@taskflow.com',
        name: 'John Developer',
        role: ROLES.MEMBER,
        avatar: null,
        bio: 'Senior Frontend Developer',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-4',
        username: 'developer2',
        email: 'dev2@taskflow.com',
        name: 'Sarah Engineer',
        role: ROLES.MEMBER,
        avatar: null,
        bio: 'Backend Developer',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'user-5',
        username: 'viewer',
        email: 'viewer@taskflow.com',
        name: 'Guest Viewer',
        role: ROLES.VIEWER,
        avatar: null,
        bio: 'Read-only access',
        createdAt: new Date().toISOString(),
      },
    ];
    
    setToStorage(STORAGE_KEYS.USERS, mockUsers);
    return mockUsers;
  }
  
  return existingUsers;
};

/**
 * Get all users
 * @returns {Array} Users array
 */
export const getAllUsers = () => {
  return getFromStorage(STORAGE_KEYS.USERS, []);
};

/**
 * Get user by ID
 * @param {string} id - User ID
 * @returns {Object|null} User object
 */
export const getUserById = (id) => {
  const users = getAllUsers();
  return users.find(user => user.id === id) || null;
};

/**
 * Get user by username
 * @param {string} username - Username
 * @returns {Object|null} User object
 */
export const getUserByUsername = (username) => {
  const users = getAllUsers();
  return users.find(user => user.username === username) || null;
};

/**
 * Get user by email
 * @param {string} email - Email
 * @returns {Object|null} User object
 */
export const getUserByEmail = (email) => {
  const users = getAllUsers();
  return users.find(user => user.email === email) || null;
};

/**
 * Create new user
 * @param {Object} userData - User data
 * @returns {Object} Created user
 */
export const createUser = (userData) => {
  const users = getAllUsers();
  
  const newUser = {
    id: generateId(),
    ...userData,
    createdAt: new Date().toISOString(),
  };
  
  users.push(newUser);
  setToStorage(STORAGE_KEYS.USERS, users);
  
  return newUser;
};

/**
 * Update user
 * @param {string} id - User ID
 * @param {Object} updates - User updates
 * @returns {Object|null} Updated user
 */
export const updateUser = (id, updates) => {
  const users = getAllUsers();
  const index = users.findIndex(user => user.id === id);
  
  if (index === -1) {
    return null;
  }
  
  users[index] = {
    ...users[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  setToStorage(STORAGE_KEYS.USERS, users);
  return users[index];
};

/**
 * Delete user
 * @param {string} id - User ID
 * @returns {boolean} Success status
 */
export const deleteUser = (id) => {
  const users = getAllUsers();
  const filtered = users.filter(user => user.id !== id);
  
  if (filtered.length === users.length) {
    return false;
  }
  
  setToStorage(STORAGE_KEYS.USERS, filtered);
  return true;
};

/**
 * Get users by role
 * @param {string} role - User role
 * @returns {Array} Filtered users
 */
export const getUsersByRole = (role) => {
  const users = getAllUsers();
  return users.filter(user => user.role === role);
};

/**
 * Search users
 * @param {string} searchTerm - Search term
 * @returns {Array} Filtered users
 */
export const searchUsers = (searchTerm) => {
  if (!searchTerm) return getAllUsers();
  
  const users = getAllUsers();
  const lowerSearch = searchTerm.toLowerCase();
  
  return users.filter(user =>
    user.name.toLowerCase().includes(lowerSearch) ||
    user.username.toLowerCase().includes(lowerSearch) ||
    user.email.toLowerCase().includes(lowerSearch)
  );
};

/**
 * Get team members (non-viewers)
 * @returns {Array} Team members
 */
export const getTeamMembers = () => {
  const users = getAllUsers();
  return users.filter(user => user.role !== ROLES.VIEWER);
};