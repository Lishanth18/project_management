// import { createContext, useContext, useState, useEffect } from 'react';
// import {
//   initKeycloak,
//   login as keycloakLogin,
//   logout as keycloakLogout,
//   getCurrentUser,
//   isAuthenticated as checkAuth,
//   hasRole,
//   hasAnyRole,
//   getToken,
// } from '@services/auth.service';
// import { initializeMockUsers } from '@services/user.service';

// const AuthContext = createContext(null);

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [isLoading, setIsLoading] = useState(true);
//   const [keycloak, setKeycloak] = useState(null);

//   useEffect(() => {
//     initializeAuth();
//     initializeMockUsers(); // Initialize mock users for development
//   }, []);

//   const initializeAuth = async () => {
//     try {
//       setIsLoading(true);
//       const keycloakInstance = await initKeycloak();
//       setKeycloak(keycloakInstance);
      
//       const authenticated = checkAuth();
//       setIsAuthenticated(authenticated);
      
//       if (authenticated) {
//         const currentUser = getCurrentUser();
//         setUser(currentUser);
//       }
//     } catch (error) {
//       console.error('Auth initialization failed:', error);
//       setIsAuthenticated(false);
//       setUser(null);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const login = async () => {
//     try {
//       await keycloakLogin();
//     } catch (error) {
//       console.error('Login failed:', error);
//       throw error;
//     }
//   };

//   const logout = async () => {
//     try {
//       await keycloakLogout();
//       setUser(null);
//       setIsAuthenticated(false);
//     } catch (error) {
//       console.error('Logout failed:', error);
//       throw error;
//     }
//   };

//   const checkUserRole = (role) => {
//     return hasRole(role);
//   };

//   const checkUserRoles = (roles) => {
//     return hasAnyRole(roles);
//   };

//   const getAuthToken = () => {
//     return getToken();
//   };

//   const value = {
//     user,
//     isAuthenticated,
//     isLoading,
//     keycloak,
//     login,
//     logout,
//     hasRole: checkUserRole,
//     hasAnyRole: checkUserRoles,
//     getToken: getAuthToken,
//   };

//   return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within AuthProvider');
//   }
//   return context;
// };


import { createContext, useContext, useState, useEffect } from 'react';
import {
  initKeycloak,
  login as serviceLogin,
  logout as serviceLogout,
  getCurrentUser,
  isAuthenticated as checkAuth,  // This is correct
  hasRole,
  hasAnyRole,
  getToken,
} from '@services/auth.service';
import { initializeMockUsers } from '@services/user.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeAuth();
    initializeMockUsers(); // Initialize mock users for development
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);
      await initKeycloak();
      
      const authenticated = checkAuth();  // Using checkAuth which maps to isAuthenticated
      setIsAuthenticated(authenticated);
      
      if (authenticated) {
        const currentUser = getCurrentUser();
        setUser(currentUser);
      }
    } catch (error) {
      console.error('Auth initialization failed:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      await serviceLogin(username, password);
      const currentUser = getCurrentUser();
      setUser(currentUser);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await serviceLogout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  };

  const checkUserRole = (role) => {
    return hasRole(role);
  };

  const checkUserRoles = (roles) => {
    return hasAnyRole(roles);
  };

  const getAuthToken = () => {
    return getToken();
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    hasRole: checkUserRole,
    hasAnyRole: checkUserRoles,
    getToken: getAuthToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};