// import { projectDB, taskDB, userDB, teamDB, activityDB, commentDB, notificationDB } from './indexedDB.service';
// import { generateId } from '@utils/helpers';
// import { addDaysToDate } from '@utils/date';
// import { TASK_STATUS, PRIORITY, PROJECT_STATUS, ROLES } from '@config/constants';

// /**
//  * Initialize all data stores with sample data
//  */
// export const initializeAllData = async () => {
//   try {
//     // Check if already initialized
//     const existingUsers = await userDB.getAll();
//     if (existingUsers.length > 0) {
//       console.log('✅ Data already initialized');
//       return;
//     }

//     console.log('🔄 Initializing all data...');

//     // 1. Initialize Users
//     const users = await initializeUsers();
    
//     // 2. Initialize Projects
//     const projects = await initializeProjects(users);
    
//     // 3. Initialize Tasks
//     const tasks = await initializeTasks(projects, users);
    
//     // 4. Initialize Team Assignments
//     await initializeTeamAssignments(projects, users);
    
//     // 5. Initialize Comments
//     await initializeComments(tasks, users);
    
//     // 6. Initialize Activities
//     await initializeActivities(projects, tasks, users);
    
//     // 7. Initialize Notifications
//     await initializeNotifications(users, tasks);

//     console.log('✅ All data initialized successfully!');
//     return { users, projects, tasks };
//   } catch (error) {
//     console.error('❌ Error initializing data:', error);
//     throw error;
//   }
// };

// /**
//  * Initialize Users
//  */
// const initializeUsers = async () => {
//   const baseDate = new Date();
  
//   const users = [
//     {
//       id: 'user-1',
//       username: 'admin',
//       email: 'admin@taskflow.com',
//       name: 'Admin User',
//       role: ROLES.ADMIN,
//       avatar: null,
//       bio: 'System Administrator with full access',
//       phone: '+1 (555) 001-0001',
//       location: 'San Francisco, CA',
//       createdAt: addDaysToDate(baseDate, -365).toISOString(),
//       lastActive: new Date().toISOString(),
//     },
//     {
//       id: 'user-2',
//       username: 'manager',
//       email: 'manager@taskflow.com',
//       name: 'Project Manager',
//       role: ROLES.MANAGER,
//       avatar: null,
//       bio: 'Managing multiple projects and teams',
//       phone: '+1 (555) 002-0002',
//       location: 'New York, NY',
//       createdAt: addDaysToDate(baseDate, -300).toISOString(),
//       lastActive: new Date().toISOString(),
//     },
//     {
//       id: 'user-3',
//       username: 'developer1',
//       email: 'john.dev@taskflow.com',
//       name: 'John Developer',
//       role: ROLES.MEMBER,
//       avatar: null,
//       bio: 'Senior Frontend Developer specializing in React',
//       phone: '+1 (555) 003-0003',
//       location: 'Austin, TX',
//       createdAt: addDaysToDate(baseDate, -200).toISOString(),
//       lastActive: new Date().toISOString(),
//     },
//     {
//       id: 'user-4',
//       username: 'developer2',
//       email: 'sarah.eng@taskflow.com',
//       name: 'Sarah Engineer',
//       role: ROLES.MEMBER,
//       avatar: null,
//       bio: 'Backend Developer with Node.js expertise',
//       phone: '+1 (555) 004-0004',
//       location: 'Seattle, WA',
//       createdAt: addDaysToDate(baseDate, -180).toISOString(),
//       lastActive: new Date().toISOString(),
//     },
//     {
//       id: 'user-5',
//       username: 'designer',
//       email: 'alex.design@taskflow.com',
//       name: 'Alex Designer',
//       role: ROLES.MEMBER,
//       avatar: null,
//       bio: 'UI/UX Designer creating beautiful interfaces',
//       phone: '+1 (555) 005-0005',
//       location: 'Los Angeles, CA',
//       createdAt: addDaysToDate(baseDate, -150).toISOString(),
//       lastActive: new Date().toISOString(),
//     },
//   ];

//   for (const user of users) {
//     await userDB.add(user);
//   }

//   console.log(`✅ Initialized ${users.length} users`);
//   return users;
// };

// /**
//  * Initialize Projects
//  */
// const initializeProjects = async (users) => {
//   const baseDate = new Date();
  
//   const projects = [
//     {
//       id: 'proj-1',
//       name: 'Website Redesign',
//       description: 'Complete redesign of company website with modern UI/UX principles and responsive design',
//       status: PROJECT_STATUS.ACTIVE,
//       priority: PRIORITY.HIGH,
//       startDate: addDaysToDate(baseDate, -30).toISOString(),
//       endDate: addDaysToDate(baseDate, 30).toISOString(),
//       ownerId: users[1].id, // Manager
//       teamMembers: [users[0].id, users[1].id, users[2].id, users[4].id],
//       completionPercentage: 45,
//       budget: 50000,
//       tags: ['web', 'design', 'frontend'],
//       createdAt: addDaysToDate(baseDate, -30).toISOString(),
//       updatedAt: new Date().toISOString(),
//     },
//     {
//       id: 'proj-2',
//       name: 'Mobile App Development',
//       description: 'Build a native mobile app for iOS and Android with cross-platform support',
//       status: PROJECT_STATUS.ACTIVE,
//       priority: PRIORITY.URGENT,
//       startDate: addDaysToDate(baseDate, -20).toISOString(),
//       endDate: addDaysToDate(baseDate, 60).toISOString(),
//       ownerId: users[1].id,
//       teamMembers: [users[1].id, users[2].id, users[3].id],
//       completionPercentage: 30,
//       budget: 80000,
//       tags: ['mobile', 'ios', 'android'],
//       createdAt: addDaysToDate(baseDate, -20).toISOString(),
//       updatedAt: new Date().toISOString(),
//     },
//     {
//       id: 'proj-3',
//       name: 'API Integration',
//       description: 'Integrate third-party APIs for payment processing and analytics tracking',
//       status: PROJECT_STATUS.ACTIVE,
//       priority: PRIORITY.MEDIUM,
//       startDate: addDaysToDate(baseDate, -10).toISOString(),
//       endDate: addDaysToDate(baseDate, 20).toISOString(),
//       ownerId: users[0].id,
//       teamMembers: [users[0].id, users[3].id],
//       completionPercentage: 60,
//       budget: 30000,
//       tags: ['api', 'integration', 'backend'],
//       createdAt: addDaysToDate(baseDate, -10).toISOString(),
//       updatedAt: new Date().toISOString(),
//     },
//     {
//       id: 'proj-4',
//       name: 'Database Migration',
//       description: 'Migrate database to new cloud infrastructure with zero downtime',
//       status: PROJECT_STATUS.COMPLETED,
//       priority: PRIORITY.HIGH,
//       startDate: addDaysToDate(baseDate, -60).toISOString(),
//       endDate: addDaysToDate(baseDate, -5).toISOString(),
//       ownerId: users[0].id,
//       teamMembers: [users[0].id, users[3].id],
//       completionPercentage: 100,
//       budget: 40000,
//       tags: ['database', 'migration', 'cloud'],
//       createdAt: addDaysToDate(baseDate, -60).toISOString(),
//       updatedAt: addDaysToDate(baseDate, -5).toISOString(),
//     },
//   ];

//   for (const project of projects) {
//     await projectDB.add(project);
//   }

//   console.log(`✅ Initialized ${projects.length} projects`);
//   return projects;
// };

// /**
//  * Initialize Tasks
//  */
// const initializeTasks = async (projects, users) => {
//   const baseDate = new Date();
//   const tasks = [];

//   // Tasks for Website Redesign
//   tasks.push(
//     {
//       id: generateId(),
//       title: 'Design new homepage mockup',
//       description: 'Create high-fidelity mockups for the new homepage with modern design principles',
//       status: TASK_STATUS.DONE,
//       priority: PRIORITY.HIGH,
//       projectId: projects[0].id,
//       assigneeId: users[4].id, // Designer
//       createdBy: users[1].id,
//       dueDate: addDaysToDate(baseDate, -5).toISOString(),
//       estimatedHours: 16,
//       timeSpent: 14,
//       tags: ['design', 'ui', 'homepage'],
//       comments: [],
//       createdAt: addDaysToDate(baseDate, -20).toISOString(),
//       updatedAt: addDaysToDate(baseDate, -5).toISOString(),
//     },
//     {
//       id: generateId(),
//       title: 'Implement responsive navigation',
//       description: 'Code the new responsive navigation menu with mobile support',
//       status: TASK_STATUS.IN_PROGRESS,
//       priority: PRIORITY.HIGH,
//       projectId: projects[0].id,
//       assigneeId: users[2].id,
//       createdBy: users[1].id,
//       dueDate: addDaysToDate(baseDate, 3).toISOString(),
//       estimatedHours: 8,
//       timeSpent: 4,
//       tags: ['frontend', 'react', 'navigation'],
//       comments: [],
//       createdAt: addDaysToDate(baseDate, -10).toISOString(),
//       updatedAt: new Date().toISOString(),
//     },
//     {
//       id: generateId(),
//       title: 'Set up SEO optimization',
//       description: 'Configure SEO meta tags, sitemap, and robots.txt',
//       status: TASK_STATUS.TODO,
//       priority: PRIORITY.MEDIUM,
//       projectId: projects[0].id,
//       assigneeId: users[2].id,
//       createdBy: users[1].id,
//       dueDate: addDaysToDate(baseDate, 7).toISOString(),
//       estimatedHours: 6,
//       timeSpent: 0,
//       tags: ['seo', 'marketing'],
//       comments: [],
//       createdAt: addDaysToDate(baseDate, -8).toISOString(),
//       updatedAt: new Date().toISOString(),
//     }
//   );

//   // Tasks for Mobile App
//   tasks.push(
//     {
//       id: generateId(),
//       title: 'Design app wireframes',
//       description: 'Create wireframes for all app screens and user flows',
//       status: TASK_STATUS.DONE,
//       priority: PRIORITY.URGENT,
//       projectId: projects[1].id,
//       assigneeId: users[4].id,
//       createdBy: users[1].id,
//       dueDate: addDaysToDate(baseDate, -8).toISOString(),
//       estimatedHours: 20,
//       timeSpent: 22,
//       tags: ['design', 'mobile', 'wireframes'],
//       comments: [],
//       createdAt: addDaysToDate(baseDate, -15).toISOString(),
//       updatedAt: addDaysToDate(baseDate, -8).toISOString(),
//     },
//     {
//       id: generateId(),
//       title: 'Build authentication flow',
//       description: 'Implement user login, registration, and password reset',
//       status: TASK_STATUS.IN_REVIEW,
//       priority: PRIORITY.URGENT,
//       projectId: projects[1].id,
//       assigneeId: users[3].id,
//       createdBy: users[1].id,
//       dueDate: addDaysToDate(baseDate, 1).toISOString(),
//       estimatedHours: 12,
//       timeSpent: 10,
//       tags: ['backend', 'auth', 'security'],
//       comments: [],
//       createdAt: addDaysToDate(baseDate, -7).toISOString(),
//       updatedAt: new Date().toISOString(),
//     }
//   );

//   // Save all tasks
//   for (const task of tasks) {
//     await taskDB.add(task);
//   }

//   console.log(`✅ Initialized ${tasks.length} tasks`);
//   return tasks;
// };

// /**
//  * Initialize Team Assignments
//  */
// const initializeTeamAssignments = async (projects, users) => {
//   const assignments = [];

//   projects.forEach(project => {
//     project.teamMembers.forEach((userId, index) => {
//       assignments.push({
//         id: generateId(),
//         projectId: project.id,
//         userId: userId,
//         role: index === 0 ? 'owner' : index === 1 ? 'lead' : 'member',
//         assignedAt: project.createdAt,
//         permissions: index === 0 ? ['all'] : index === 1 ? ['edit', 'assign'] : ['view', 'comment'],
//       });
//     });
//   });

//   for (const assignment of assignments) {
//     await teamDB.add(assignment);
//   }

//   console.log(`✅ Initialized ${assignments.length} team assignments`);
// };

// /**
//  * Initialize Comments
//  */
// const initializeComments = async (tasks, users) => {
//   const comments = [];

//   tasks.slice(0, 3).forEach(task => {
//     comments.push({
//       id: generateId(),
//       taskId: task.id,
//       userId: users[1].id,
//       userName: users[1].name,
//       content: 'Great progress on this task! Keep it up.',
//       createdAt: new Date().toISOString(),
//     });
//   });

//   for (const comment of comments) {
//     await commentDB.add(comment);
//   }

//   console.log(`✅ Initialized ${comments.length} comments`);
// };

// /**
//  * Initialize Activities
//  */
// const initializeActivities = async (projects, tasks, users) => {
//   const activities = [];

//   tasks.forEach(task => {
//     activities.push({
//       id: generateId(),
//       userId: task.createdBy,
//       projectId: task.projectId,
//       taskId: task.id,
//       actionType: 'task_created',
//       description: `Created task: ${task.title}`,
//       timestamp: task.createdAt,
//     });

//     if (task.status === TASK_STATUS.DONE) {
//       activities.push({
//         id: generateId(),
//         userId: task.assigneeId,
//         projectId: task.projectId,
//         taskId: task.id,
//         actionType: 'task_completed',
//         description: `Completed task: ${task.title}`,
//         timestamp: task.updatedAt,
//       });
//     }
//   });

//   for (const activity of activities) {
//     await activityDB.add(activity);
//   }

//   console.log(`✅ Initialized ${activities.length} activities`);
// };

// /**
//  * Initialize Notifications
//  */
// const initializeNotifications = async (users, tasks) => {
//   const notifications = [];

//   users.forEach(user => {
//     notifications.push({
//       id: generateId(),
//       userId: user.id,
//       type: 'welcome',
//       title: 'Welcome to TaskFlow Pro',
//       message: 'Start managing your projects efficiently!',
//       read: false,
//       timestamp: new Date().toISOString(),
//     });
//   });

//   for (const notification of notifications) {
//     await notificationDB.add(notification);
//   }

//   console.log(`✅ Initialized ${notifications.length} notifications`);
// };