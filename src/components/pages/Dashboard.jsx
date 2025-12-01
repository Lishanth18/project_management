import { useEffect, useState } from 'react';
import { FolderKanban, CheckSquare, CheckCircle2, Users } from 'lucide-react';
import { useAuth } from '@contexts/AuthContext';
import { useApp } from '@contexts/AppContext';
import { usePermissions } from '@hooks';
import { getProjectStatistics } from '@services/project.service';
import { getTaskStatistics, getAllTasks } from '@services/task.service';
import { getAllUsers } from '@services/user.service';
import { 
  StatCard, 
  RecentActivity, 
  QuickActions, 
  TaskStatusChart, 
  UpcomingDeadlines 
} from '@components/dashboard';
import { TASK_STATUS, ROLES } from '@config/constants';
import { Card } from '@components/common';

const Dashboard = () => {
  const { user } = useAuth();
  const { projects, tasks } = useApp();
  const permissions = usePermissions();
  const [projectStats, setProjectStats] = useState({});
  const [taskStats, setTaskStats] = useState({});
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, [projects, tasks]);

  const loadDashboardData = () => {
    // Load statistics based on role
    const projStats = getProjectStatistics();
    const tskStats = getTaskStatistics();
    
    setProjectStats(projStats);
    setTaskStats(tskStats);

    // Filter tasks based on role
    let filteredTasks = getAllTasks();
    
    // Members see only their assigned tasks
    if (user?.role === ROLES.MEMBER) {
      filteredTasks = filteredTasks.filter(task => task.assigneeId === user.id);
    }
    // Viewers, Admins, and Managers see all tasks

    // Load upcoming tasks (tasks with due dates, not done)
    const upcoming = filteredTasks
      .filter(task => task.dueDate && task.status !== TASK_STATUS.DONE)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
    
    setUpcomingTasks(upcoming);

    // Generate activities
    const users = getAllUsers();
    const activities = generateMockActivities(filteredTasks, users);
    setRecentActivities(activities);
  };

  const generateMockActivities = (tasks, users) => {
    const activities = [];
    const recentTasks = tasks.slice(-5).reverse();

    recentTasks.forEach((task, index) => {
      const taskUser = users.find(u => u.id === task.assigneeId) || user;
      activities.push({
        id: `activity-${index}`,
        userName: taskUser.name,
        action: task.status === TASK_STATUS.DONE ? 'completed task' : 'created task',
        details: task.title,
        type: task.status === TASK_STATUS.DONE ? 'task_completed' : 'task_created',
        timestamp: task.updatedAt || task.createdAt,
      });
    });

    return activities;
  };

  const activeTasks = taskStats.todo + taskStats.inProgress + taskStats.inReview;

  // Filter stats based on role
  const getFilteredStats = () => {
    if (user?.role === ROLES.MEMBER) {
      // Members see only their tasks
      const myTasks = tasks.filter(t => t.assigneeId === user.id);
      return {
        projects: projects.filter(p => p.teamMembers?.includes(user.id)).length,
        activeTasks: myTasks.filter(t => t.status !== TASK_STATUS.DONE).length,
        completedTasks: myTasks.filter(t => t.status === TASK_STATUS.DONE).length,
        teamMembers: permissions.canViewUsers() ? getAllUsers().length : 0,
      };
    }

    // Viewers, Admins, and Managers see all stats
    return {
      projects: projectStats.total || 0,
      activeTasks: activeTasks || 0,
      completedTasks: taskStats.done || 0,
      teamMembers: getAllUsers().length,
    };
  };

  const stats = getFilteredStats();

  return (
    <div className="space-y-6 w-full">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 ml-5">
          Welcome back, {user?.name}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {permissions.isAdmin() && "You have full system access as Administrator"}
          {permissions.isManager() && "Manage your projects and team"}
          {permissions.isMember() && "Here's your task overview"}
          {permissions.isViewer() && "View all projects and tasks (read-only)"}
        </p>
      </div>

      {/* Role Badge */}
      {user?.role && (
        <Card className="inline-block">
          <div className="px-4 py-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Your Role: </span>
            <span className={`
              px-2 py-1 rounded text-sm font-medium
              ${user.role === ROLES.ADMIN ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : ''}
              ${user.role === ROLES.MANAGER ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' : ''}
              ${user.role === ROLES.MEMBER ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : ''}
              ${user.role === ROLES.VIEWER ? 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' : ''}
            `}>
              {user.role.toUpperCase()}
            </span>
          </div>
        </Card>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Projects Card - Show based on permission */}
        {permissions.canViewProject() && (
          <StatCard
            title={permissions.isMember() ? "My Projects" : "Total Projects"}
            value={stats.projects}
            icon={FolderKanban}
            color="primary"
            trend="up"
            trendValue="+12%"
          />
        )}

        {/* Active Tasks */}
        <StatCard
          title={permissions.isMember() ? "My Active Tasks" : "Active Tasks"}
          value={stats.activeTasks}
          icon={CheckSquare}
          color="warning"
          trend="up"
          trendValue="+8%"
        />

        {/* Completed Tasks */}
        <StatCard
          title={permissions.isMember() ? "My Completed" : "Completed Tasks"}
          value={stats.completedTasks}
          icon={CheckCircle2}
          color="success"
          trend="up"
          trendValue="+23%"
        />

        {/* Team Members - Only for Admin/Manager */}
        {permissions.canViewUsers() && (
          <StatCard
            title="Team Members"
            value={stats.teamMembers}
            icon={Users}
            color="info"
          />
        )}
      </div>

      {/* Quick Actions - Role-based */}
      {permissions.dashboardAccess.viewTeamActivity && <QuickActions />}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Chart - Show based on permission */}
        {(permissions.isAdmin() || permissions.isManager()) && (
          <TaskStatusChart taskStats={taskStats} />
        )}

        {/* Upcoming Deadlines - Show for all */}
        <UpcomingDeadlines tasks={upcomingTasks} />
      </div>

      {/* Recent Activity - Hide from Viewer */}
      {permissions.dashboardAccess.viewTeamActivity && (
        <RecentActivity activities={recentActivities} />
      )}

      {/* Access Limitations Notice for Viewer */}
      {permissions.isViewer() && (
        <Card>
          <div className="p-6 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ℹ️ You have <strong>read-only</strong> access. Contact your administrator to request additional permissions.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;