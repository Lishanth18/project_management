import { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Download, TrendingUp, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { getProjectStatistics } from '@services/project.service';
import { getTaskStatistics } from '@services/task.service';
import { getAllUsers } from '@services/user.service';
import { Card, Button, Select, Loading } from '@components/common';
import { 
  TASK_STATUS_LABELS, 
  PROJECT_STATUS_LABELS, 
  PRIORITY_LABELS 
} from '@config/constants';

const Reports = () => {
  const { projects, tasks } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('month');
  const [projectStats, setProjectStats] = useState({});
  const [taskStats, setTaskStats] = useState({});

  useEffect(() => {
    loadReportData();
  }, [projects, tasks]);

  const loadReportData = () => {
    setIsLoading(true);
    const projStats = getProjectStatistics();
    const tskStats = getTaskStatistics();
    
    setProjectStats(projStats);
    setTaskStats(tskStats);
    
    setTimeout(() => setIsLoading(false), 500);
  };

  // Project Status Distribution
  const projectStatusData = [
    { name: PROJECT_STATUS_LABELS.active, value: projectStats.active || 0, color: '#10b981' },
    { name: PROJECT_STATUS_LABELS.on_hold, value: projectStats.onHold || 0, color: '#f59e0b' },
    { name: PROJECT_STATUS_LABELS.completed, value: projectStats.completed || 0, color: '#3b82f6' },
    { name: PROJECT_STATUS_LABELS.archived, value: projectStats.archived || 0, color: '#6b7280' },
  ];

  // Task Status Distribution
  const taskStatusData = [
    { name: TASK_STATUS_LABELS.backlog, value: taskStats.backlog || 0, color: '#6b7280' },
    { name: TASK_STATUS_LABELS.todo, value: taskStats.todo || 0, color: '#3b82f6' },
    { name: TASK_STATUS_LABELS.in_progress, value: taskStats.inProgress || 0, color: '#f59e0b' },
    { name: TASK_STATUS_LABELS.in_review, value: taskStats.inReview || 0, color: '#a855f7' },
    { name: TASK_STATUS_LABELS.done, value: taskStats.done || 0, color: '#10b981' },
  ];

  // Team Workload
  const users = getAllUsers();
  const teamWorkloadData = users.map(user => {
    const userTasks = tasks.filter(task => task.assigneeId === user.id);
    return {
      name: user.name.split(' ')[0], // First name only
      tasks: userTasks.length,
      completed: userTasks.filter(t => t.status === 'done').length,
    };
  });

  // Task Completion Trend (Mock data - last 6 months)
  const completionTrendData = [
    { month: 'Jul', completed: 12, created: 15 },
    { month: 'Aug', completed: 18, created: 20 },
    { month: 'Sep', completed: 15, created: 18 },
    { month: 'Oct', completed: 22, created: 25 },
    { month: 'Nov', completed: 28, created: 30 },
    { month: 'Dec', completed: taskStats.done || 0, created: tasks.length },
  ];

  // Priority Distribution
  const priorityData = [
    { 
      name: 'Low', 
      value: tasks.filter(t => t.priority === 'low').length,
      color: '#6b7280'
    },
    { 
      name: 'Medium', 
      value: tasks.filter(t => t.priority === 'medium').length,
      color: '#3b82f6'
    },
    { 
      name: 'High', 
      value: tasks.filter(t => t.priority === 'high').length,
      color: '#f59e0b'
    },
    { 
      name: 'Urgent', 
      value: tasks.filter(t => t.priority === 'urgent').length,
      color: '#ef4444'
    },
  ];

  const handleExport = () => {
    const reportData = {
      generated: new Date().toISOString(),
      projectStats,
      taskStats,
      projects,
      tasks,
    };
    
    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskflow-report-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Custom Tooltip for Pie Charts - with colored background
  const PieCustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const itemColor = payload[0].payload.color;
      return (
        <div 
          className="rounded-lg p-3 shadow-lg"
          style={{ 
            backgroundColor: itemColor
          }}
        >
          <p className="text-sm font-medium text-white">
            {payload[0].name}
          </p>
          <p className="text-sm text-white/90">
            {payload[0].value} {payload[0].name.toLowerCase()}
          </p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip for other charts
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {payload[0].name}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {payload[0].value} {payload[0].dataKey}
          </p>
        </div>
      );
    }
    return null;
  };

  if (isLoading) {
    return <Loading />;
  }

  const completionRate = tasks.length > 0 
    ? Math.round((taskStats.done / tasks.length) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 ml-5">
            Reports & Analytics
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your team's performance and project progress
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            options={[
              { value: 'week', label: 'Last Week' },
              { value: 'month', label: 'Last Month' },
              { value: 'quarter', label: 'Last Quarter' },
              { value: 'year', label: 'Last Year' },
            ]}
            containerClassName="mb-0 w-40"
          />
          <Button
            variant="primary"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExport}
          >
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Projects
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {projectStats.total || 0}
              </p>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +12% this month
              </p>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Total Tasks
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {tasks.length}
              </p>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +8% this month
              </p>
            </div>
            <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Completion Rate
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {completionRate}%
              </p>
              <p className="text-sm text-green-600 dark:text-green-400 mt-1 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +5% this month
              </p>
            </div>
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                Overdue Tasks
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white">
                {tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length}
              </p>
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Needs attention
              </p>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </Card>
      </div>


      {/* Graph */}
      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Completion Trend */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Task Completion Trend
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={completionTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="completed" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Completed"
              />
              <Line 
                type="monotone" 
                dataKey="created" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Created"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Project Status Distribution */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Project Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={projectStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => 
                  percent > 0 ? `${name} ${(percent * 100).toFixed(0)}%` : ''
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                style={{ outline: 'none' }}
              >
                {projectStatusData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color}
                    style={{ outline: 'none' }}
                  />
                ))}
              </Pie>
              <Tooltip 
                content={<PieCustomTooltip />}
                wrapperStyle={{ outline: 'none' }}
                cursor={false}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Task Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskStatusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" fill="#3b82f6" name="Tasks">
                {taskStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Team Workload */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Team Workload
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={teamWorkloadData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="tasks" fill="#3b82f6" name="Total Tasks" />
              <Bar dataKey="completed" fill="#10b981" name="Completed" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Priority Distribution */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Task Priority Distribution
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={priorityData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis type="number" stroke="#9ca3af" />
            <YAxis dataKey="name" type="category" stroke="#9ca3af" />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" fill="#3b82f6" name="Tasks">
              {priorityData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};

export default Reports;