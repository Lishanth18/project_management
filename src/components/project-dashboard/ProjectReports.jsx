import { useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Card } from '@components/common';
import { TrendingUp, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { taskDB } from '@services/indexedDB.service';
import { TASK_STATUS_LABELS, PRIORITY_LABELS } from '@config/constants';

const ProjectReports = ({ projectId }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});

  useEffect(() => {
    loadReports();
  }, [projectId]);

  const loadReports = async () => {
    const projectTasks = await taskDB.getByProject(projectId);
    setTasks(projectTasks);
    calculateStats(projectTasks);
  };

  const calculateStats = (tasks) => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'done').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const overdueTasks = tasks.filter(t => 
      t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done'
    ).length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    setStats({
      total: totalTasks,
      completed: completedTasks,
      inProgress: inProgressTasks,
      overdue: overdueTasks,
      completionRate,
    });
  };

  // Task Status Distribution
  const statusData = [
    { name: TASK_STATUS_LABELS.backlog, value: tasks.filter(t => t.status === 'backlog').length, color: '#6b7280' },
    { name: TASK_STATUS_LABELS.todo, value: tasks.filter(t => t.status === 'todo').length, color: '#3b82f6' },
    { name: TASK_STATUS_LABELS.in_progress, value: tasks.filter(t => t.status === 'in_progress').length, color: '#f59e0b' },
    { name: TASK_STATUS_LABELS.in_review, value: tasks.filter(t => t.status === 'in_review').length, color: '#a855f7' },
    { name: TASK_STATUS_LABELS.done, value: tasks.filter(t => t.status === 'done').length, color: '#10b981' },
  ].filter(item => item.value > 0);

  // Priority Distribution
  const priorityData = [
    { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: '#6b7280' },
    { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: '#3b82f6' },
    { name: 'High', value: tasks.filter(t => t.priority === 'high').length, color: '#f59e0b' },
    { name: 'Urgent', value: tasks.filter(t => t.priority === 'urgent').length, color: '#ef4444' },
  ].filter(item => item.value > 0);

  // Time tracking data (mock - in real app would come from actual time logs)
  const timeData = [
    { name: 'Week 1', estimated: 40, actual: 38 },
    { name: 'Week 2', estimated: 35, actual: 42 },
    { name: 'Week 3', estimated: 45, actual: 43 },
    { name: 'Week 4', estimated: 38, actual: 36 },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-white">
            {payload[0].name}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {payload[0].value} tasks
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Tasks</p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <CheckCircle2 className="w-10 h-10 text-blue-500" />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-green-600 dark:text-green-400 font-medium">+12%</span>
              <span className="text-gray-500">vs last month</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Completed</p>
                <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
              </div>
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-gray-500">Completion Rate:</span>
              <span className="text-green-600 dark:text-green-400 font-medium">{stats.completionRate}%</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">In Progress</p>
                <p className="text-3xl font-bold text-orange-600">{stats.inProgress}</p>
              </div>
              <Clock className="w-10 h-10 text-orange-500" />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-gray-500">Active work</span>
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Overdue</p>
                <p className="text-3xl font-bold text-red-600">{stats.overdue}</p>
              </div>
              <AlertCircle className="w-10 h-10 text-red-500" />
            </div>
            <div className="flex items-center gap-1 text-sm">
              <span className="text-red-600 dark:text-red-400">Needs attention</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Distribution */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Task Status Distribution
            </h3>
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => 
                      percent > 0 ? `${name} ${(percent * 100).toFixed(0)}%` : ''
                    }
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                No task data available
              </div>
            )}
          </div>
        </Card>

        {/* Priority Distribution */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Task Priority Distribution
            </h3>
            {priorityData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#3b82f6" name="Tasks">
                    {priorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[300px] text-gray-500">
                No priority data available
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Time Tracking */}
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Time Tracking - Estimated vs Actual
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" label={{ value: 'Hours', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="estimated" 
                stroke="#3b82f6" 
                strokeWidth={2}
                name="Estimated Hours"
              />
              <Line 
                type="monotone" 
                dataKey="actual" 
                stroke="#10b981" 
                strokeWidth={2}
                name="Actual Hours"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};

export default ProjectReports;