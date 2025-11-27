import { STORAGE_KEYS, TASK_STATUS } from '@config/constants';
import { getFromStorage, setToStorage } from '@utils/storage';
import { generateId } from '@utils/helpers';
import { updateProjectCompletion, getProjectById } from './project.service';

/**
 * Get all tasks
 * @returns {Array} Tasks array
 */
export const getAllTasks = () => {
  return getFromStorage(STORAGE_KEYS.TASKS, []);
};

/**
 * Get task by ID
 * @param {string} id - Task ID
 * @returns {Object|null} Task object
 */
export const getTaskById = (id) => {
  const tasks = getAllTasks();
  return tasks.find(task => task.id === id) || null;
};

/**
 * Create new task
 * @param {Object} taskData - Task data
 * @returns {Object} Created task
 */
export const createTask = (taskData) => {
  const tasks = getAllTasks();
  
  const newTask = {
    id: generateId(),
    ...taskData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    comments: [],
    timeSpent: 0,
    subtasks: [],
  };
  
  tasks.push(newTask);
  setToStorage(STORAGE_KEYS.TASKS, tasks);
  
  // Update project completion
  if (newTask.projectId) {
    calculateAndUpdateProjectCompletion(newTask.projectId);
  }
  
  return newTask;
};

/**
 * Update task
 * @param {string} id - Task ID
 * @param {Object} updates - Task updates
 * @returns {Object|null} Updated task
 */
export const updateTask = (id, updates) => {
  const tasks = getAllTasks();
  const index = tasks.findIndex(task => task.id === id);
  
  if (index === -1) {
    return null;
  }
  
  const oldProjectId = tasks[index].projectId;
  
  tasks[index] = {
    ...tasks[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  setToStorage(STORAGE_KEYS.TASKS, tasks);
  
  // Update project completion for both old and new project
  if (oldProjectId) {
    calculateAndUpdateProjectCompletion(oldProjectId);
  }
  if (updates.projectId && updates.projectId !== oldProjectId) {
    calculateAndUpdateProjectCompletion(updates.projectId);
  }
  
  return tasks[index];
};

/**
 * Delete task
 * @param {string} id - Task ID
 * @returns {boolean} Success status
 */
export const deleteTask = (id) => {
  const tasks = getAllTasks();
  const task = tasks.find(t => t.id === id);
  const filtered = tasks.filter(task => task.id !== id);
  
  if (filtered.length === tasks.length) {
    return false;
  }
  
  setToStorage(STORAGE_KEYS.TASKS, filtered);
  
  // Update project completion
  if (task?.projectId) {
    calculateAndUpdateProjectCompletion(task.projectId);
  }
  
  return true;
};

/**
 * Get tasks by project ID
 * @param {string} projectId - Project ID
 * @returns {Array} Filtered tasks
 */
export const getTasksByProject = (projectId) => {
  const tasks = getAllTasks();
  return tasks.filter(task => task.projectId === projectId);
};

/**
 * Get tasks by status
 * @param {string} status - Task status
 * @returns {Array} Filtered tasks
 */
export const getTasksByStatus = (status) => {
  const tasks = getAllTasks();
  return tasks.filter(task => task.status === status);
};

/**
 * Get tasks by assignee
 * @param {string} assigneeId - Assignee ID
 * @returns {Array} Filtered tasks
 */
export const getTasksByAssignee = (assigneeId) => {
  const tasks = getAllTasks();
  return tasks.filter(task => task.assigneeId === assigneeId);
};

/**
 * Search tasks
 * @param {string} searchTerm - Search term
 * @returns {Array} Filtered tasks
 */
export const searchTasks = (searchTerm) => {
  if (!searchTerm) return getAllTasks();
  
  const tasks = getAllTasks();
  const lowerSearch = searchTerm.toLowerCase();
  
  return tasks.filter(task =>
    task.title.toLowerCase().includes(lowerSearch) ||
    (task.description && task.description.toLowerCase().includes(lowerSearch))
  );
};

/**
 * Add comment to task
 * @param {string} taskId - Task ID
 * @param {Object} comment - Comment data
 * @returns {Object|null} Updated task
 */
export const addTaskComment = (taskId, comment) => {
  const task = getTaskById(taskId);
  
  if (!task) {
    return null;
  }
  
  const newComment = {
    id: generateId(),
    ...comment,
    createdAt: new Date().toISOString(),
  };
  
  const updatedComments = [...(task.comments || []), newComment];
  return updateTask(taskId, { comments: updatedComments });
};

/**
 * Update task status
 * @param {string} taskId - Task ID
 * @param {string} newStatus - New status
 * @returns {Object|null} Updated task
 */
export const updateTaskStatus = (taskId, newStatus) => {
  return updateTask(taskId, { status: newStatus });
};

/**
 * Calculate and update project completion percentage
 * @param {string} projectId - Project ID
 */
const calculateAndUpdateProjectCompletion = (projectId) => {
  const projectTasks = getTasksByProject(projectId);
  
  if (projectTasks.length === 0) {
    updateProjectCompletion(projectId, 0);
    return;
  }
  
  const completedTasks = projectTasks.filter(task => task.status === TASK_STATUS.DONE).length;
  const percentage = Math.round((completedTasks / projectTasks.length) * 100);
  
  updateProjectCompletion(projectId, percentage);
};

/**
 * Get task statistics
 * @returns {Object} Task statistics
 */
export const getTaskStatistics = () => {
  const tasks = getAllTasks();
  
  return {
    total: tasks.length,
    backlog: tasks.filter(t => t.status === TASK_STATUS.BACKLOG).length,
    todo: tasks.filter(t => t.status === TASK_STATUS.TODO).length,
    inProgress: tasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS).length,
    inReview: tasks.filter(t => t.status === TASK_STATUS.IN_REVIEW).length,
    done: tasks.filter(t => t.status === TASK_STATUS.DONE).length,
  };
};

/**
 * Get overdue tasks
 * @returns {Array} Overdue tasks
 */
export const getOverdueTasks = () => {
  const tasks = getAllTasks();
  const now = new Date();
  
  return tasks.filter(task => 
    task.dueDate && 
    new Date(task.dueDate) < now && 
    task.status !== TASK_STATUS.DONE
  );
};