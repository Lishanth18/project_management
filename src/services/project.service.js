import { STORAGE_KEYS, PROJECT_STATUS } from '@config/constants';
import { getFromStorage, setToStorage } from '@utils/storage';
import { generateId } from '@utils/helpers';
import { getAllUsers } from './user.service';

/**
 * Get all projects
 * @returns {Array} Projects array
 */
export const getAllProjects = () => {
  return getFromStorage(STORAGE_KEYS.PROJECTS, []);
};

/**
 * Get project by ID
 * @param {string} id - Project ID
 * @returns {Object|null} Project object
 */
export const getProjectById = (id) => {
  const projects = getAllProjects();
  return projects.find(project => project.id === id) || null;
};

/**
 * Create new project
 * @param {Object} projectData - Project data
 * @returns {Object} Created project
 */
export const createProject = (projectData) => {
  const projects = getAllProjects();
  
  const newProject = {
    id: generateId(),
    ...projectData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completionPercentage: 0,
    teamMembers: projectData.teamMembers || [],
  };
  
  projects.push(newProject);
  setToStorage(STORAGE_KEYS.PROJECTS, projects);
  
  return newProject;
};

/**
 * Update project
 * @param {string} id - Project ID
 * @param {Object} updates - Project updates
 * @returns {Object|null} Updated project
 */
export const updateProject = (id, updates) => {
  const projects = getAllProjects();
  const index = projects.findIndex(project => project.id === id);
  
  if (index === -1) {
    return null;
  }
  
  projects[index] = {
    ...projects[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  
  setToStorage(STORAGE_KEYS.PROJECTS, projects);
  return projects[index];
};

/**
 * Delete project
 * @param {string} id - Project ID
 * @returns {boolean} Success status
 */
export const deleteProject = (id) => {
  const projects = getAllProjects();
  const filtered = projects.filter(project => project.id !== id);
  
  if (filtered.length === projects.length) {
    return false;
  }
  
  setToStorage(STORAGE_KEYS.PROJECTS, filtered);
  return true;
};

/**
 * Get projects by status
 * @param {string} status - Project status
 * @returns {Array} Filtered projects
 */
export const getProjectsByStatus = (status) => {
  const projects = getAllProjects();
  return projects.filter(project => project.status === status);
};

/**
 * Get active projects
 * @returns {Array} Active projects
 */
export const getActiveProjects = () => {
  return getProjectsByStatus(PROJECT_STATUS.ACTIVE);
};

/**
 * Search projects
 * @param {string} searchTerm - Search term
 * @returns {Array} Filtered projects
 */
export const searchProjects = (searchTerm) => {
  if (!searchTerm) return getAllProjects();
  
  const projects = getAllProjects();
  const lowerSearch = searchTerm.toLowerCase();
  
  return projects.filter(project =>
    project.name.toLowerCase().includes(lowerSearch) ||
    project.description.toLowerCase().includes(lowerSearch)
  );
};

/**
 * Update project completion percentage
 * @param {string} projectId - Project ID
 * @param {number} percentage - Completion percentage
 * @returns {Object|null} Updated project
 */
export const updateProjectCompletion = (projectId, percentage) => {
  return updateProject(projectId, { completionPercentage: percentage });
};

/**
 * Get project statistics
 * @returns {Object} Project statistics
 */
export const getProjectStatistics = () => {
  const projects = getAllProjects();
  
  return {
    total: projects.length,
    active: projects.filter(p => p.status === PROJECT_STATUS.ACTIVE).length,
    onHold: projects.filter(p => p.status === PROJECT_STATUS.ON_HOLD).length,
    completed: projects.filter(p => p.status === PROJECT_STATUS.COMPLETED).length,
    archived: projects.filter(p => p.status === PROJECT_STATUS.ARCHIVED).length,
  };
};

/**
 * Get team members for a project
 * @param {string} projectId - Project ID
 * @returns {Array} Array of user objects
 */
export const getProjectTeamMembers = (projectId) => {
  const project = getProjectById(projectId);
  if (!project || !project.teamMembers || project.teamMembers.length === 0) {
    return [];
  }

  // Get user details for each team member ID
  const users = getAllUsers();
  return project.teamMembers
    .map(memberId => users.find(user => user.id === memberId))
    .filter(Boolean); // Remove any undefined values
};

/**
 * Add team member to project
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID
 * @returns {Object|null} Updated project
 */
export const addTeamMemberToProject = (projectId, userId) => {
  const project = getProjectById(projectId);
  if (!project) {
    return null;
  }

  const teamMembers = project.teamMembers || [];
  
  if (!teamMembers.includes(userId)) {
    teamMembers.push(userId);
    return updateProject(projectId, { teamMembers });
  }

  return project;
};

/**
 * Remove team member from project
 * @param {string} projectId - Project ID
 * @param {string} userId - User ID
 * @returns {Object|null} Updated project
 */
export const removeTeamMemberFromProject = (projectId, userId) => {
  const project = getProjectById(projectId);
  if (!project) {
    return null;
  }

  const teamMembers = (project.teamMembers || []).filter(id => id !== userId);
  return updateProject(projectId, { teamMembers });
};