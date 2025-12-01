import { createContext, useContext, useState, useEffect } from 'react';
import { projectDB, taskDB, userDB, initDB } from '@services/indexedDB.service';
import { initializeMockData } from '@services/mockData.service';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  
  // Kanban drag state
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });

  // Load initial data
  useEffect(() => {
    const initializeData = async () => {
      try {
        console.log('🔄 Initializing IndexedDB...');
        await initDB();
        console.log('✅ IndexedDB initialized');
        
        // Check if migration is needed
        const migrated = localStorage.getItem('indexeddb_migrated');
        if (!migrated) {
          console.log('🔄 Migrating mock data to IndexedDB...');
          await initializeMockDataToIndexedDB();
          localStorage.setItem('indexeddb_migrated', 'true');
          console.log('✅ Mock data migrated');
        }
        
        await loadData();
      } catch (error) {
        console.error('❌ Error initializing data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, []);

  // Initialize mock data to IndexedDB
  const initializeMockDataToIndexedDB = async () => {
    try {
      // Get mock data
      const mockData = initializeMockData();
      
      // Clear existing data
      const existingProjects = await projectDB.getAll();
      if (existingProjects.length === 0) {
        // Add mock projects
        for (const project of mockData.projects) {
          await projectDB.add(project);
        }
        console.log('✅ Mock projects added to IndexedDB');
      }
      
      const existingTasks = await taskDB.getAll();
      if (existingTasks.length === 0) {
        // Add mock tasks
        for (const task of mockData.tasks) {
          await taskDB.add(task);
        }
        console.log('✅ Mock tasks added to IndexedDB');
      }
      
      // Add users if needed
      const existingUsers = await userDB.getAll();
      if (existingUsers.length === 0) {
        const mockUsers = [
          {
            id: 'user-1',
            username: 'admin',
            email: 'admin@taskflow.com',
            name: 'Admin User',
            role: 'admin',
            avatar: null,
            bio: 'System Administrator',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'user-2',
            username: 'manager',
            email: 'manager@taskflow.com',
            name: 'Project Manager',
            role: 'manager',
            avatar: null,
            bio: 'Managing multiple projects',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'user-3',
            username: 'developer1',
            email: 'dev1@taskflow.com',
            name: 'John Developer',
            role: 'member',
            avatar: null,
            bio: 'Senior Frontend Developer',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'user-4',
            username: 'developer2',
            email: 'dev2@taskflow.com',
            name: 'Sarah Engineer',
            role: 'member',
            avatar: null,
            bio: 'Backend Developer',
            createdAt: new Date().toISOString(),
          },
        ];
        
        for (const user of mockUsers) {
          await userDB.add(user);
        }
        console.log('✅ Mock users added to IndexedDB');
      }
    } catch (error) {
      console.error('❌ Error initializing mock data:', error);
    }
  };

  const loadData = async () => {
    try {
      console.log('🔄 Loading data from IndexedDB...');
      const loadedProjects = await projectDB.getAll();
      const loadedTasks = await taskDB.getAll();
      const loadedUsers = await userDB.getAll();

      console.log('✅ Data loaded:', {
        projects: loadedProjects.length,
        tasks: loadedTasks.length,
        users: loadedUsers.length,
      });

      setProjects(loadedProjects);
      setTasks(loadedTasks);
      setUsers(loadedUsers);
    } catch (error) {
      console.error('❌ Error loading data:', error);
    }
  };

  const refreshProjects = async () => {
    try {
      console.log('🔄 Refreshing projects...');
      const loadedProjects = await projectDB.getAll();
      setProjects(loadedProjects);
      console.log('✅ Projects refreshed:', loadedProjects.length);
    } catch (error) {
      console.error('❌ Error refreshing projects:', error);
    }
  };

  const refreshTasks = async () => {
    try {
      console.log('🔄 Refreshing tasks...');
      const loadedTasks = await taskDB.getAll();
      setTasks(loadedTasks);
      console.log('✅ Tasks refreshed:', loadedTasks.length);
    } catch (error) {
      console.error('❌ Error refreshing tasks:', error);
    }
  };

  const refreshUsers = async () => {
    try {
      const loadedUsers = await userDB.getAll();
      setUsers(loadedUsers);
    } catch (error) {
      console.error('❌ Error refreshing users:', error);
    }
  };

  const addNotification = (notification) => {
    const newNotification = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const markNotificationAsRead = (id) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  // Kanban drag actions
  const startDraggingTask = (task) => {
    setDraggedTask(task);
  };

  const updateDragPosition = (x, y) => {
    setDragPosition({ x, y });
  };

  const stopDraggingTask = () => {
    setDraggedTask(null);
    setDragPosition({ x: 0, y: 0 });
  };

  const value = {
    // Data
    projects,
    tasks,
    users,
    selectedProject,
    selectedTask,
    notifications,
    sidebarOpen,
    isLoading,

    // Actions
    setSelectedProject,
    setSelectedTask,
    refreshProjects,
    refreshTasks,
    refreshUsers,
    loadData,
    
    // Notifications
    addNotification,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
    
    // UI
    toggleSidebar,
    setSidebarOpen,
    
    // Kanban drag
    draggedTask,
    dragPosition,
    startDraggingTask,
    updateDragPosition,
    stopDraggingTask,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};