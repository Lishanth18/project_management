import { useEffect, useState } from 'react';
import { FolderKanban, CheckSquare, CheckCircle2, Users } from 'lucide-react';
import { useAuth } from '@contexts/AuthContext';
import { useApp } from '@contexts/AppContext';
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
import { TASK_STATUS } from '@config/constants';

const Dashboard = () => {
  const { user } = useAuth();
  const { projects, tasks } = useApp();
  const [projectStats, setProjectStats] = useState({});
  const [taskStats, setTaskStats] = useState({});
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, [projects, tasks]);

  const loadDashboardData = () => {
    // Load statistics
    const projStats = getProjectStatistics();
    const tskStats = getTaskStatistics();
    
    setProjectStats(projStats);
    setTaskStats(tskStats);

    // Load upcoming tasks (tasks with due dates, not done)
    const allTasks = getAllTasks();
    const upcoming = allTasks
      .filter(task => task.dueDate && task.status !== TASK_STATUS.DONE)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
    
    setUpcomingTasks(upcoming);

    // Generate mock recent activities (in real app, this would come from activity log)
    const users = getAllUsers();
    const activities = generateMockActivities(allTasks, users);
    setRecentActivities(activities);
  };

  const generateMockActivities = (tasks, users) => {
    const activities = [];
    const recentTasks = tasks.slice(-5).reverse();

    recentTasks.forEach((task, index) => {
      const user = users[Math.floor(Math.random() * users.length)];
      activities.push({
        id: `activity-${index}`,
        userName: user.name,
        action: task.status === TASK_STATUS.DONE ? 'completed task' : 'created task',
        details: task.title,
        type: task.status === TASK_STATUS.DONE ? 'task_completed' : 'task_created',
        timestamp: task.updatedAt || task.createdAt,
      });
    });

    return activities;
  };

  const activeTasks = taskStats.todo + taskStats.inProgress + taskStats.inReview;

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {user?.name} 
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's what's happening with your projects today.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Projects"
          value={projectStats.total || 0}
          icon={FolderKanban}
          color="primary"
          trend="up"
          trendValue="+12%"
        />
        <StatCard
          title="Active Tasks"
          value={activeTasks || 0}
          icon={CheckSquare}
          color="warning"
          trend="up"
          trendValue="+8%"
        />
        <StatCard
          title="Completed Tasks"
          value={taskStats.done || 0}
          icon={CheckCircle2}
          color="success"
          trend="up"
          trendValue="+23%"
        />
        <StatCard
          title="Team Members"
          value={getAllUsers().length}
          icon={Users}
          color="info"
        />
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Chart */}
        <TaskStatusChart taskStats={taskStats} />

        {/* Upcoming Deadlines */}
        <UpcomingDeadlines tasks={upcomingTasks} />
      </div>

      {/* Recent Activity */}
      <RecentActivity activities={recentActivities} />
    </div>
  );
};

export default Dashboard;