import { STORAGE_KEYS, PROJECT_STATUS, TASK_STATUS, PRIORITY } from '@config/constants';
import { getFromStorage, setToStorage } from '@utils/storage';
import { generateId } from '@utils/helpers';
import { addDaysToDate } from '@utils/date';

/**
 * Initialize mock data for development
 */
export const initializeMockData = () => {
  // Check if data already exists
  const existingProjects = getFromStorage(STORAGE_KEYS.PROJECTS, []);
  const existingTasks = getFromStorage(STORAGE_KEYS.TASKS, []);

  // Only initialize if no data exists
  if (existingProjects.length === 0 && existingTasks.length === 0) {
    const projects = createMockProjects();
    const tasks = createMockTasks(projects);

    setToStorage(STORAGE_KEYS.PROJECTS, projects);
    setToStorage(STORAGE_KEYS.TASKS, tasks);

    return { projects, tasks };
  }

  return { projects: existingProjects, tasks: existingTasks };
};

const createMockProjects = () => {
  const baseDate = new Date();
  
  return [
    {
      id: 'proj-1',
      name: 'Website Redesign',
      description: 'Complete redesign of company website with modern UI/UX',
      status: PROJECT_STATUS.ACTIVE,
      priority: PRIORITY.HIGH,
      startDate: addDaysToDate(baseDate, -30).toISOString(),
      endDate: addDaysToDate(baseDate, 30).toISOString(),
      teamMembers: ['user-1', 'user-2', 'user-3'],
      completionPercentage: 45,
      createdAt: addDaysToDate(baseDate, -30).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'proj-2',
      name: 'Mobile App Development',
      description: 'Build a native mobile app for iOS and Android',
      status: PROJECT_STATUS.ACTIVE,
      priority: PRIORITY.URGENT,
      startDate: addDaysToDate(baseDate, -20).toISOString(),
      endDate: addDaysToDate(baseDate, 60).toISOString(),
      teamMembers: ['user-2', 'user-3', 'user-4'],
      completionPercentage: 30,
      createdAt: addDaysToDate(baseDate, -20).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'proj-3',
      name: 'API Integration',
      description: 'Integrate third-party APIs for payment and analytics',
      status: PROJECT_STATUS.ACTIVE,
      priority: PRIORITY.MEDIUM,
      startDate: addDaysToDate(baseDate, -10).toISOString(),
      endDate: addDaysToDate(baseDate, 20).toISOString(),
      teamMembers: ['user-3', 'user-4'],
      completionPercentage: 60,
      createdAt: addDaysToDate(baseDate, -10).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'proj-4',
      name: 'Database Migration',
      description: 'Migrate database to new infrastructure',
      status: PROJECT_STATUS.COMPLETED,
      priority: PRIORITY.HIGH,
      startDate: addDaysToDate(baseDate, -60).toISOString(),
      endDate: addDaysToDate(baseDate, -5).toISOString(),
      teamMembers: ['user-4'],
      completionPercentage: 100,
      createdAt: addDaysToDate(baseDate, -60).toISOString(),
      updatedAt: addDaysToDate(baseDate, -5).toISOString(),
    },
  ];
};

const createMockTasks = (projects) => {
  const baseDate = new Date();
  const tasks = [];

  // Tasks for Website Redesign
  tasks.push(
    {
      id: 'task-1',
      title: 'Design new homepage mockup',
      description: 'Create high-fidelity mockups for the new homepage',
      status: TASK_STATUS.DONE,
      priority: PRIORITY.HIGH,
      projectId: 'proj-1',
      assigneeId: 'user-3',
      dueDate: addDaysToDate(baseDate, -5).toISOString(),
      estimatedHours: 16,
      tags: ['design', 'ui'],
      comments: [],
      timeSpent: 14,
      createdAt: addDaysToDate(baseDate, -20).toISOString(),
      updatedAt: addDaysToDate(baseDate, -5).toISOString(),
    },
    {
      id: 'task-2',
      title: 'Implement responsive navigation',
      description: 'Code the new responsive navigation menu',
      status: TASK_STATUS.IN_PROGRESS,
      priority: PRIORITY.HIGH,
      projectId: 'proj-1',
      assigneeId: 'user-2',
      dueDate: addDaysToDate(baseDate, 3).toISOString(),
      estimatedHours: 8,
      tags: ['frontend', 'react'],
      comments: [],
      timeSpent: 4,
      createdAt: addDaysToDate(baseDate, -10).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      title: 'Set up SEO optimization',
      description: 'Configure SEO meta tags and sitemap',
      status: TASK_STATUS.TODO,
      priority: PRIORITY.MEDIUM,
      projectId: 'proj-1',
      assigneeId: 'user-3',
      dueDate: addDaysToDate(baseDate, 7).toISOString(),
      estimatedHours: 6,
      tags: ['seo', 'marketing'],
      comments: [],
      timeSpent: 0,
      createdAt: addDaysToDate(baseDate, -8).toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  // Tasks for Mobile App Development
  tasks.push(
    {
      id: 'task-4',
      title: 'Design app wireframes',
      description: 'Create wireframes for all app screens',
      status: TASK_STATUS.DONE,
      priority: PRIORITY.URGENT,
      projectId: 'proj-2',
      assigneeId: 'user-3',
      dueDate: addDaysToDate(baseDate, -8).toISOString(),
      estimatedHours: 20,
      tags: ['design', 'mobile'],
      comments: [],
      timeSpent: 22,
      createdAt: addDaysToDate(baseDate, -15).toISOString(),
      updatedAt: addDaysToDate(baseDate, -8).toISOString(),
    },
    {
      id: 'task-5',
      title: 'Build authentication flow',
      description: 'Implement user login and registration',
      status: TASK_STATUS.IN_REVIEW,
      priority: PRIORITY.URGENT,
      projectId: 'proj-2',
      assigneeId: 'user-4',
      dueDate: addDaysToDate(baseDate, 1).toISOString(),
      estimatedHours: 12,
      tags: ['backend', 'auth'],
      comments: [],
      timeSpent: 10,
      createdAt: addDaysToDate(baseDate, -7).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-6',
      title: 'Integrate push notifications',
      description: 'Set up Firebase push notifications',
      status: TASK_STATUS.TODO,
      priority: PRIORITY.MEDIUM,
      projectId: 'proj-2',
      assigneeId: 'user-2',
      dueDate: addDaysToDate(baseDate, 10).toISOString(),
      estimatedHours: 8,
      tags: ['mobile', 'notifications'],
      comments: [],
      timeSpent: 0,
      createdAt: addDaysToDate(baseDate, -5).toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  // Tasks for API Integration
  tasks.push(
    {
      id: 'task-7',
      title: 'Integrate Stripe payment',
      description: 'Set up Stripe payment gateway',
      status: TASK_STATUS.IN_PROGRESS,
      priority: PRIORITY.HIGH,
      projectId: 'proj-3',
      assigneeId: 'user-4',
      dueDate: addDaysToDate(baseDate, 2).toISOString(),
      estimatedHours: 10,
      tags: ['backend', 'payment'],
      comments: [],
      timeSpent: 6,
      createdAt: addDaysToDate(baseDate, -6).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-8',
      title: 'Connect Google Analytics',
      description: 'Integrate GA4 for analytics tracking',
      status: TASK_STATUS.DONE,
      priority: PRIORITY.MEDIUM,
      projectId: 'proj-3',
      assigneeId: 'user-3',
      dueDate: addDaysToDate(baseDate, -2).toISOString(),
      estimatedHours: 4,
      tags: ['analytics'],
      comments: [],
      timeSpent: 3,
      createdAt: addDaysToDate(baseDate, -8).toISOString(),
      updatedAt: addDaysToDate(baseDate, -2).toISOString(),
    }
  );

  // Backlog tasks
  tasks.push(
    {
      id: 'task-9',
      title: 'Write API documentation',
      description: 'Document all API endpoints',
      status: TASK_STATUS.BACKLOG,
      priority: PRIORITY.LOW,
      projectId: 'proj-3',
      assigneeId: null,
      dueDate: addDaysToDate(baseDate, 15).toISOString(),
      estimatedHours: 8,
      tags: ['documentation'],
      comments: [],
      timeSpent: 0,
      createdAt: addDaysToDate(baseDate, -3).toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'task-10',
      title: 'Performance optimization',
      description: 'Optimize app performance and loading times',
      status: TASK_STATUS.BACKLOG,
      priority: PRIORITY.MEDIUM,
      projectId: 'proj-1',
      assigneeId: null,
      dueDate: addDaysToDate(baseDate, 20).toISOString(),
      estimatedHours: 12,
      tags: ['performance'],
      comments: [],
      timeSpent: 0,
      createdAt: addDaysToDate(baseDate, -2).toISOString(),
      updatedAt: new Date().toISOString(),
    }
  );

  return tasks;
};