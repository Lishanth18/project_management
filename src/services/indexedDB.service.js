// IndexedDB Service for TaskFlow Pro
const DB_NAME = 'TaskFlowDB';
const DB_VERSION = 1;

// Store names
const STORES = {
  PROJECTS: 'projects',
  TASKS: 'tasks',
  USERS: 'users',
  TIMELINE: 'timeline',
  REPORTS: 'reports',
};

let db = null;

/**
 * Initialize IndexedDB
 */
export const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      console.error('IndexedDB failed to open');
      reject(request.error);
    };

    request.onsuccess = () => {
      db = request.result;
      console.log('IndexedDB initialized successfully');
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      db = event.target.result;

      // Create Projects store
      if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
        const projectStore = db.createObjectStore(STORES.PROJECTS, { keyPath: 'id' });
        projectStore.createIndex('status', 'status', { unique: false });
        projectStore.createIndex('priority', 'priority', { unique: false });
        projectStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Create Tasks store
      if (!db.objectStoreNames.contains(STORES.TASKS)) {
        const taskStore = db.createObjectStore(STORES.TASKS, { keyPath: 'id' });
        taskStore.createIndex('projectId', 'projectId', { unique: false });
        taskStore.createIndex('status', 'status', { unique: false });
        taskStore.createIndex('assigneeId', 'assigneeId', { unique: false });
        taskStore.createIndex('dueDate', 'dueDate', { unique: false });
      }

      // Create Users store
      if (!db.objectStoreNames.contains(STORES.USERS)) {
        db.createObjectStore(STORES.USERS, { keyPath: 'id' });
      }

      // Create Timeline store
      if (!db.objectStoreNames.contains(STORES.TIMELINE)) {
        const timelineStore = db.createObjectStore(STORES.TIMELINE, { keyPath: 'id' });
        timelineStore.createIndex('projectId', 'projectId', { unique: false });
        timelineStore.createIndex('timestamp', 'timestamp', { unique: false });
      }

      // Create Reports store
      if (!db.objectStoreNames.contains(STORES.REPORTS)) {
        const reportsStore = db.createObjectStore(STORES.REPORTS, { keyPath: 'id' });
        reportsStore.createIndex('projectId', 'projectId', { unique: false });
      }
    };
  });
};

/**
 * Generic add operation
 */
export const addItem = (storeName, item) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.add(item);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Generic get operation
 */
export const getItem = (storeName, id) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Generic get all operation
 */
export const getAllItems = (storeName) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Generic update operation
 */
export const updateItem = (storeName, item) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.put(item);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Generic delete operation
 */
export const deleteItem = (storeName, id) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Get items by index
 */
export const getItemsByIndex = (storeName, indexName, value) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    const index = store.index(indexName);
    const request = index.getAll(value);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Clear all data from a store
 */
export const clearStore = (storeName) => {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    const request = store.clear();

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
};

/**
 * Project-specific operations
 */
export const projectDB = {
  add: (project) => addItem(STORES.PROJECTS, project),
  get: (id) => getItem(STORES.PROJECTS, id),
  getAll: () => getAllItems(STORES.PROJECTS),
  update: (project) => updateItem(STORES.PROJECTS, project),
  delete: (id) => deleteItem(STORES.PROJECTS, id),
  getByStatus: (status) => getItemsByIndex(STORES.PROJECTS, 'status', status),
};

/**
 * Task-specific operations
 */
export const taskDB = {
  add: (task) => addItem(STORES.TASKS, task),
  get: (id) => getItem(STORES.TASKS, id),
  getAll: () => getAllItems(STORES.TASKS),
  update: (task) => updateItem(STORES.TASKS, task),
  delete: (id) => deleteItem(STORES.TASKS, id),
  getByProject: (projectId) => getItemsByIndex(STORES.TASKS, 'projectId', projectId),
  getByStatus: (status) => getItemsByIndex(STORES.TASKS, 'status', status),
  getByAssignee: (assigneeId) => getItemsByIndex(STORES.TASKS, 'assigneeId', assigneeId),
};

/**
 * Timeline-specific operations
 */
export const timelineDB = {
  add: (event) => addItem(STORES.TIMELINE, event),
  get: (id) => getItem(STORES.TIMELINE, id),
  getAll: () => getAllItems(STORES.TIMELINE),
  getByProject: (projectId) => getItemsByIndex(STORES.TIMELINE, 'projectId', projectId),
  delete: (id) => deleteItem(STORES.TIMELINE, id),
};

/**
 * User-specific operations
 */
export const userDB = {
  add: (user) => addItem(STORES.USERS, user),
  get: (id) => getItem(STORES.USERS, id),
  getAll: () => getAllItems(STORES.USERS),
  update: (user) => updateItem(STORES.USERS, user),
};

/**
 * Migrate data from localStorage to IndexedDB
 */
export const migrateFromLocalStorage = async () => {
  try {
    // Migrate projects
    const projects = JSON.parse(localStorage.getItem('taskflow_projects') || '[]');
    for (const project of projects) {
      await projectDB.add(project);
    }

    // Migrate tasks
    const tasks = JSON.parse(localStorage.getItem('taskflow_tasks') || '[]');
    for (const task of tasks) {
      await taskDB.add(task);
    }

    // Migrate users
    const users = JSON.parse(localStorage.getItem('taskflow_users') || '[]');
    for (const user of users) {
      await userDB.add(user);
    }

    console.log('Migration from localStorage completed');
  } catch (error) {
    console.error('Migration error:', error);
  }
};

export { STORES };