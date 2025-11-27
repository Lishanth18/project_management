import { createContext, useContext, useState, useEffect } from 'react';
import { getAllProjects } from '@services/project.service';
import { getAllTasks } from '@services/task.service';
import { getAllUsers } from '@services/user.service';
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
  
  // Kanban drag state
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });

  // Load initial data
  useEffect(() => {
    initializeMockData(); // Initialize mock data if none exists
    loadData();
  }, []);

  const loadData = () => {
    const loadedProjects = getAllProjects();
    const loadedTasks = getAllTasks();
    const loadedUsers = getAllUsers();

    setProjects(loadedProjects);
    setTasks(loadedTasks);
    setUsers(loadedUsers);
  };

  const refreshProjects = () => {
    const loadedProjects = getAllProjects();
    setProjects(loadedProjects);
  };

  const refreshTasks = () => {
    const loadedTasks = getAllTasks();
    setTasks(loadedTasks);
  };

  const refreshUsers = () => {
    const loadedUsers = getAllUsers();
    setUsers(loadedUsers);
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