import { z } from 'zod';
import { TASK_STATUS, PRIORITY, PROJECT_STATUS } from '../config/constants';

// Project Validation Schema
export const projectSchema = z.object({
  name: z.string()
    .min(3, 'Project name must be at least 3 characters')
    .max(100, 'Project name must be less than 100 characters'),
  
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(500, 'Description must be less than 500 characters'),
  
  startDate: z.string()
    .refine(date => !isNaN(Date.parse(date)), 'Invalid start date'),
  
  endDate: z.string()
    .refine(date => !isNaN(Date.parse(date)), 'Invalid end date'),
  
  status: z.enum([
    PROJECT_STATUS.ACTIVE,
    PROJECT_STATUS.ON_HOLD,
    PROJECT_STATUS.COMPLETED,
    PROJECT_STATUS.ARCHIVED
  ]),
  
  priority: z.enum([
    PRIORITY.LOW,
    PRIORITY.MEDIUM,
    PRIORITY.HIGH,
    PRIORITY.URGENT
  ]),
  
  teamMembers: z.array(z.string()).optional(),
}).refine(data => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: 'End date must be after start date',
  path: ['endDate'],
});

// Task Validation Schema
export const taskSchema = z.object({
  title: z.string()
    .min(3, 'Task title must be at least 3 characters')
    .max(150, 'Task title must be less than 150 characters'),
  
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description must be less than 1000 characters')
    .optional(),
  
  status: z.enum([
    TASK_STATUS.BACKLOG,
    TASK_STATUS.TODO,
    TASK_STATUS.IN_PROGRESS,
    TASK_STATUS.IN_REVIEW,
    TASK_STATUS.DONE
  ]),
  
  priority: z.enum([
    PRIORITY.LOW,
    PRIORITY.MEDIUM,
    PRIORITY.HIGH,
    PRIORITY.URGENT
  ]),
  
  assigneeId: z.string().optional(),
  
  dueDate: z.string()
    .refine(date => !isNaN(Date.parse(date)), 'Invalid due date')
    .optional(),
  
  estimatedHours: z.number()
    .min(0, 'Estimated hours cannot be negative')
    .max(1000, 'Estimated hours seems too high')
    .optional(),
  
  projectId: z.string()
    .min(1, 'Project is required'),
  
  tags: z.array(z.string()).optional(),
});

// Comment Validation Schema
export const commentSchema = z.object({
  content: z.string()
    .min(1, 'Comment cannot be empty')
    .max(500, 'Comment must be less than 500 characters'),
});

// User Profile Validation Schema
export const userProfileSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters'),
  
  email: z.string()
    .email('Invalid email address'),
  
  role: z.string(),
  
  avatar: z.string().url('Invalid avatar URL').optional(),
  
  bio: z.string()
    .max(200, 'Bio must be less than 200 characters')
    .optional(),
});

// Login Validation Schema
export const loginSchema = z.object({
  username: z.string()
    .min(3, 'Username must be at least 3 characters'),
  
  password: z.string()
    .min(6, 'Password must be at least 6 characters'),
});