// import Keycloak from 'keycloak-js';
// import keycloakConfig from '@config/keycloak.config';
// import { STORAGE_KEYS } from '@config/constants';
// import { setToStorage, getFromStorage, removeFromStorage } from '@utils/storage';

// let keycloakInstance = null;

// // At the top of the file, add this:
// const USE_MOCK_AUTH = false; // Keep this false to use Keycloak

// // Update the initKeycloak function:
// export const initKeycloak = async () => {
//   if (USE_MOCK_AUTH) {
//     console.log('🔧 Running in MOCK AUTH mode');
//     return Promise.resolve(null);
//   }

//   try {
//     const Keycloak = (await import('keycloak-js')).default;
//     const keycloakConfig = (await import('@config/keycloak.config')).default;
    
//     console.log('🔐 Initializing Keycloak with config:', keycloakConfig);
    
//     keycloakInstance = new Keycloak(keycloakConfig);

//     const authenticated = await keycloakInstance.init({
//       onLoad: 'check-sso',
//       checkLoginIframe: false,
//       pkceMethod: 'S256',
//     });

//     console.log('✅ Keycloak initialized. Authenticated:', authenticated);

//     if (authenticated) {
//       const userInfo = await keycloakInstance.loadUserProfile();
//       localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userInfo));
//       localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, keycloakInstance.token);
//     }

//     return keycloakInstance;
//   } catch (error) {
//     console.error('❌ Keycloak init failed:', error);
//     console.error('Error details:', {
//       message: error.message,
//       stack: error.stack,
//     });
//     return null;
//   }
// };
// /**
//  * Initialize Keycloak
//  * @returns {Promise<Keycloak>} Keycloak instance
//  */

// /**
//  * Login user
//  * @returns {Promise<void>}
//  */
// export const login = async () => {
//   if (!keycloakInstance) {
//     throw new Error('Keycloak not initialized');
//   }
  
//   try {
//     await keycloakInstance.login({
//       redirectUri: window.location.origin + '/dashboard',
//     });
//   } catch (error) {
//     console.error('Login failed:', error);
//     throw error;
//   }
// };

// /**
//  * Logout user
//  * @returns {Promise<void>}
//  */
// export const logout = async () => {
//   if (!keycloakInstance) {
//     throw new Error('Keycloak not initialized');
//   }
  
//   try {
//     removeFromStorage(STORAGE_KEYS.AUTH_TOKEN);
//     removeFromStorage(STORAGE_KEYS.CURRENT_USER);
    
//     await keycloakInstance.logout({
//       redirectUri: window.location.origin,
//     });
//   } catch (error) {
//     console.error('Logout failed:', error);
//     throw error;
//   }
// };

// /**
//  * Get current user
//  * @returns {Object|null} Current user
//  */
// export const getCurrentUser = () => {
//   return getFromStorage(STORAGE_KEYS.CURRENT_USER);
// };

// /**
//  * Check if user is authenticated
//  * @returns {boolean} Authentication status
//  */
// export const isAuthenticated = () => {
//   return keycloakInstance?.authenticated || false;
// };

// /**
//  * Check if user has role
//  * @param {string} role - Role to check
//  * @returns {boolean} Has role
//  */
// export const hasRole = (role) => {
//   return keycloakInstance?.hasRealmRole(role) || false;
// };

// /**
//  * Check if user has any of the roles
//  * @param {Array<string>} roles - Roles to check
//  * @returns {boolean} Has any role
//  */
// export const hasAnyRole = (roles) => {
//   return roles.some(role => hasRole(role));
// };

// /**
//  * Get auth token
//  * @returns {string|null} Auth token
//  */
// export const getToken = () => {
//   return keycloakInstance?.token || getFromStorage(STORAGE_KEYS.AUTH_TOKEN);
// };

// /**
//  * Update token
//  * @returns {Promise<boolean>} Token updated
//  */
// export const updateToken = async () => {
//   if (!keycloakInstance) {
//     return false;
//   }
  
//   try {
//     const refreshed = await keycloakInstance.updateToken(30);
//     if (refreshed) {
//       setToStorage(STORAGE_KEYS.AUTH_TOKEN, keycloakInstance.token);
//     }
//     return refreshed;
//   } catch (error) {
//     console.error('Failed to update token:', error);
//     return false;
//   }
// };

// /**
//  * Get Keycloak instance
//  * @returns {Keycloak|null} Keycloak instance
//  */
// export const getKeycloakInstance = () => {
//   return keycloakInstance;
// };

// // .........................

import { STORAGE_KEYS } from '@config/constants';

// Mock mode - set to true to bypass Keycloak
const USE_MOCK_AUTH = true;

// Mock user data
const MOCK_USERS = {
  admin: { 
    username: 'admin', 
    password: 'admin123', 
    role: 'admin', 
    name: 'Admin User',
    email: 'admin@taskflow.com' 
  },
  manager: { 
    username: 'manager', 
    password: 'manager123', 
    role: 'manager', 
    name: 'Manager User',
    email: 'manager@taskflow.com' 
  },
  developer: { 
    username: 'developer', 
    password: 'dev123', 
    role: 'member', 
    name: 'Developer User',
    email: 'developer@taskflow.com' 
  },
};

let mockUser = null;

// Mock Authentication Functions
const mockLogin = (username, password) => {
  const user = MOCK_USERS[username];
  if (user && user.password === password) {
    mockUser = {
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(mockUser));
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, 'mock-token-' + Date.now());
    return true;
  }
  return false;
};

const mockLogout = () => {
  mockUser = null;
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
};

const mockGetCurrentUser = () => {
  if (mockUser) return mockUser;
  const stored = localStorage.getItem(STORAGE_KEYS.USER);
  if (stored) {
    mockUser = JSON.parse(stored);
    return mockUser;
  }
  return null;
};

const mockIsAuthenticated = () => {
  return !!localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

// Initialize Keycloak (returns null in mock mode)
export const initKeycloak = async () => {
  console.log('🔧 Running in MOCK AUTH mode - Keycloak disabled');
  return Promise.resolve(null);
};

// Login - EXPORTED
export const login = async (username, password) => {
  if (mockLogin(username, password)) {
    return Promise.resolve();
  }
  throw new Error('Invalid credentials');
};

// Logout - EXPORTED
export const logout = async () => {
  mockLogout();
  window.location.href = '/';
  return Promise.resolve();
};

// Get current user - EXPORTED
export const getCurrentUser = () => {
  return mockGetCurrentUser();
};

// Check authentication - EXPORTED (this was missing!)
export const isAuthenticated = () => {
  return mockIsAuthenticated();
};

// Check role - EXPORTED
export const hasRole = (role) => {
  const user = mockGetCurrentUser();
  return user ? user.role === role : false;
};

// Check any role - EXPORTED
export const hasAnyRole = (roles) => {
  const user = mockGetCurrentUser();
  return user ? roles.includes(user.role) : false;
};

// Get token - EXPORTED
export const getToken = () => {
  return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
};

// Refresh token - EXPORTED
export const refreshToken = async () => {
  return Promise.resolve('mock-token-' + Date.now());
};