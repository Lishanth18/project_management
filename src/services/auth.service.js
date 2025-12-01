// src/services/auth.service.js - DEBUG VERSION
import Keycloak from 'keycloak-js';
import { STORAGE_KEYS, ROLES } from '@config/constants';
import { setToStorage, getFromStorage, removeFromStorage } from '@utils/storage';

// Keycloak configuration
const keycloakConfig = {
  url: 'http://localhost:8080',
  realm: 'productmanagement',
  clientId: 'projectmanagement',
};

let keycloakInstance = null;

// Set to FALSE to try Keycloak, TRUE to use mock
const USE_MOCK_AUTH = true; // Keep this TRUE for now

/**
 * Initialize Keycloak with better error handling
 */
export const initKeycloak = async () => {
  if (USE_MOCK_AUTH) {
    console.log('🔧 Running in MOCK AUTH mode');
    return Promise.resolve(null);
  }

  console.log('🚀 Attempting Keycloak initialization...');
  console.log('Config:', keycloakConfig);

  try {
    keycloakInstance = new Keycloak(keycloakConfig);

    console.log('⏳ Calling keycloak.init()...');
    
    const authenticated = await keycloakInstance.init({
      onLoad: 'check-sso',
      silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
      checkLoginIframe: false,
      pkceMethod: 'S256',
      flow: 'standard'
    });

    console.log('✅ Keycloak init completed');
    console.log('Authenticated:', authenticated);
    console.log('Token:', keycloakInstance.token ? 'Present' : 'Not present');

    if (authenticated) {
      console.log('✅ User is authenticated, loading profile...');
      await loadUserProfile();
      setupTokenRefresh();
    } else {
      console.log('ℹ️ User not authenticated yet');
    }

    return keycloakInstance;
  } catch (error) {
    console.error('❌ Keycloak initialization FAILED');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Full error:', error);
    
    // Check if Keycloak server is reachable
    try {
      const response = await fetch('http://localhost:8080');
      console.log('✅ Keycloak server is reachable');
    } catch (fetchError) {
      console.error('❌ Cannot reach Keycloak server at http://localhost:8080');
      console.error('Make sure Keycloak is running: docker ps | grep keycloak');
    }
    
    throw error;
  }
};

/**
 * Load user profile from Keycloak
 */
const loadUserProfile = async () => {
  try {
    console.log('📋 Loading user profile...');
    const userInfo = await keycloakInstance.loadUserProfile();
    const roles = keycloakInstance.tokenParsed?.realm_access?.roles || [];
    
    console.log('👤 User Profile loaded:', userInfo);
    console.log('🎭 User Roles:', roles);
    
    const user = {
      id: userInfo.id || userInfo.sub,
      username: userInfo.username || userInfo.preferred_username,
      email: userInfo.email,
      name: userInfo.firstName && userInfo.lastName 
        ? `${userInfo.firstName} ${userInfo.lastName}`
        : userInfo.username || userInfo.preferred_username,
      role: determineUserRole(roles),
      roles: roles,
      avatar: userInfo.avatar || null,
      createdAt: new Date().toISOString(),
    };

    setToStorage(STORAGE_KEYS.CURRENT_USER, user);
    setToStorage(STORAGE_KEYS.AUTH_TOKEN, keycloakInstance.token);
    
    console.log('✅ User stored in localStorage:', user);
    return user;
  } catch (error) {
    console.error('❌ Error loading user profile:', error);
    return null;
  }
};

/**
 * Determine primary user role from Keycloak roles
 */
const determineUserRole = (roles) => {
  console.log('🔍 Determining role from:', roles);
  
  if (roles.includes('Admin') || roles.includes('admin') || roles.includes('ADMIN')) {
    return ROLES.ADMIN;
  }
  if (roles.includes('Manager') || roles.includes('manager') || roles.includes('MANAGER')) {
    return ROLES.MANAGER;
  }
  if (roles.includes('Member') || roles.includes('member') || roles.includes('MEMBER') ||
      roles.includes('Developer') || roles.includes('developer')) {
    return ROLES.MEMBER;
  }
  if (roles.includes('Viewer') || roles.includes('viewer') || roles.includes('VIEWER') ||
      roles.includes('User') || roles.includes('user')) {
    return ROLES.VIEWER;
  }
  
  console.log('⚠️ No matching role found, defaulting to VIEWER');
  return ROLES.VIEWER;
};

/**
 * Setup automatic token refresh
 */
const setupTokenRefresh = () => {
  setInterval(() => {
    keycloakInstance.updateToken(70).then((refreshed) => {
      if (refreshed) {
        console.log('🔄 Token refreshed');
        setToStorage(STORAGE_KEYS.AUTH_TOKEN, keycloakInstance.token);
      }
    }).catch(() => {
      console.error('❌ Failed to refresh token');
      logout();
    });
  }, 300000);
};

/**
 * Login user
 */
export const login = async (username, password) => {
  console.log('🔐 Login attempt - USE_MOCK_AUTH:', USE_MOCK_AUTH);
  
  if (USE_MOCK_AUTH) {
    return mockLogin(username, password);
  }

  if (!keycloakInstance) {
    console.error('❌ Keycloak not initialized');
    throw new Error('Keycloak not initialized. Make sure initKeycloak() was called.');
  }

  try {
    console.log('🔄 Redirecting to Keycloak login...');
    console.log('Current URL:', window.location.href);
    console.log('Redirect URI:', window.location.origin + '/dashboard');
    
    // Keycloak uses redirect-based login
    await keycloakInstance.login({
      redirectUri: window.location.origin + '/dashboard',
      prompt: 'login',
    });
    
    // This code won't execute due to redirect
    console.log('This should not appear');
  } catch (error) {
    console.error('❌ Login failed:', error);
    throw error;
  }
};

/**
 * Logout user
 */
export const logout = async () => {
  console.log('👋 Logout called - USE_MOCK_AUTH:', USE_MOCK_AUTH);
  
  if (USE_MOCK_AUTH) {
    return mockLogout();
  }

  if (!keycloakInstance) {
    throw new Error('Keycloak not initialized');
  }

  try {
    removeFromStorage(STORAGE_KEYS.AUTH_TOKEN);
    removeFromStorage(STORAGE_KEYS.CURRENT_USER);

    await keycloakInstance.logout({
      redirectUri: window.location.origin,
    });
  } catch (error) {
    console.error('❌ Logout failed:', error);
    throw error;
  }
};

/**
 * Get current user
 */
export const getCurrentUser = () => {
  if (USE_MOCK_AUTH) {
    return mockGetCurrentUser();
  }
  
  const user = getFromStorage(STORAGE_KEYS.CURRENT_USER);
  console.log('Getting current user:', user);
  return user;
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  if (USE_MOCK_AUTH) {
    return mockIsAuthenticated();
  }
  
  const hasToken = !!getFromStorage(STORAGE_KEYS.AUTH_TOKEN);
  const keycloakAuth = keycloakInstance?.authenticated || false;
  
  console.log('isAuthenticated check:', { hasToken, keycloakAuth });
  return hasToken || keycloakAuth;
};

/**
 * Check if user has specific role
 */
export const hasRole = (role) => {
  if (USE_MOCK_AUTH) {
    return mockHasRole(role);
  }

  const user = getCurrentUser();
  return user?.role === role || user?.roles?.includes(role);
};

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (roles) => {
  if (USE_MOCK_AUTH) {
    return mockHasAnyRole(roles);
  }

  return roles.some(role => hasRole(role));
};

/**
 * Get auth token
 */
export const getToken = () => {
  if (USE_MOCK_AUTH) {
    return mockGetToken();
  }

  return keycloakInstance?.token || getFromStorage(STORAGE_KEYS.AUTH_TOKEN);
};

/**
 * Update token
 */
export const updateToken = async (minValidity = 30) => {
  if (USE_MOCK_AUTH) {
    return true;
  }

  if (!keycloakInstance) {
    return false;
  }

  try {
    const refreshed = await keycloakInstance.updateToken(minValidity);
    if (refreshed) {
      setToStorage(STORAGE_KEYS.AUTH_TOKEN, keycloakInstance.token);
    }
    return refreshed;
  } catch (error) {
    console.error('Failed to update token:', error);
    return false;
  }
};

/**
 * Get Keycloak instance
 */
export const getKeycloakInstance = () => {
  return keycloakInstance;
};

// ============================================
// MOCK AUTHENTICATION (for development)
// ============================================

const MOCK_USERS = {
  admin: {
    username: 'admin',
    password: 'admin123',
    role: ROLES.ADMIN,
    name: 'Admin User',
    email: 'admin@taskflow.com',
    id: 'user-1',
  },
  manager: {
    username: 'manager',
    password: 'manager123',
    role: ROLES.MANAGER,
    name: 'Project Manager',
    email: 'manager@taskflow.com',
    id: 'user-2',
  },
  developer: {
    username: 'developer',
    password: 'dev123',
    role: ROLES.MEMBER,
    name: 'Developer User',
    email: 'developer@taskflow.com',
    id: 'user-3',
  },
  viewer: {
    username: 'viewer',
    password: 'viewer123',
    role: ROLES.VIEWER,
    name: 'Viewer User',
    email: 'viewer@taskflow.com',
    id: 'user-4',
  },
  alex: {
    username: 'alex',
    password: 'alex123',
    role: ROLES.ADMIN,
    name: 'Alex Antony',
    email: 'alex@gmail.com',
    id: 'user-5',
  },
  lisanth: {
    username: 'lisanth',
    password: 'lisanth123',
    role: ROLES.MANAGER,
    name: 'Lisanth V',
    email: 'lisanth5072@gmail.com',
    id: 'user-6',
  },
  vievk: {
    username: 'vievk',
    password: 'vievk123',
    role: ROLES.VIEWER,
    name: 'Vievk Prasath',
    email: 'viek@gmail.com',
    id: 'user-7',
  },
};

let mockUser = null;

const mockLogin = (username, password) => {
  console.log('🔓 Mock login attempt:', username);
  
  const user = MOCK_USERS[username.toLowerCase()];
  if (user && user.password === password) {
    mockUser = {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      roles: [user.role],
      createdAt: new Date().toISOString(),
    };
    
    setToStorage(STORAGE_KEYS.CURRENT_USER, mockUser);
    setToStorage(STORAGE_KEYS.AUTH_TOKEN, 'mock-token-' + Date.now());
    
    console.log('✅ Mock login successful:', mockUser);
    return Promise.resolve();
  }
  
  console.error('❌ Mock login failed: Invalid credentials');
  return Promise.reject(new Error('Invalid credentials'));
};

const mockLogout = () => {
  console.log('👋 Mock logout');
  mockUser = null;
  removeFromStorage(STORAGE_KEYS.CURRENT_USER);
  removeFromStorage(STORAGE_KEYS.AUTH_TOKEN);
  window.location.href = '/';
  return Promise.resolve();
};

const mockGetCurrentUser = () => {
  if (mockUser) return mockUser;
  const stored = getFromStorage(STORAGE_KEYS.CURRENT_USER);
  if (stored) {
    mockUser = stored;
    return mockUser;
  }
  return null;
};

const mockIsAuthenticated = () => {
  return !!getFromStorage(STORAGE_KEYS.AUTH_TOKEN);
};

const mockHasRole = (role) => {
  const user = mockGetCurrentUser();
  return user?.role === role;
};

const mockHasAnyRole = (roles) => {
  const user = mockGetCurrentUser();
  return user ? roles.includes(user.role) : false;
};

const mockGetToken = () => {
  return getFromStorage(STORAGE_KEYS.AUTH_TOKEN);
};