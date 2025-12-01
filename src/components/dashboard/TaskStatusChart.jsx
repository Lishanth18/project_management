import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Card } from '@components/common';
import { TASK_STATUS_LABELS } from '@config/constants';

const TaskStatusChart = ({ taskStats }) => {
  const data = [
    { name: TASK_STATUS_LABELS.backlog, value: taskStats.backlog, color: '#6b7280' },
    { name: TASK_STATUS_LABELS.todo, value: taskStats.todo, color: '#3b82f6' },
    { name: TASK_STATUS_LABELS.in_progress, value: taskStats.inProgress, color: '#f59e0b' },
    { name: TASK_STATUS_LABELS.in_review, value: taskStats.inReview, color: '#a855f7' },
    { name: TASK_STATUS_LABELS.done, value: taskStats.done, color: '#10b981' },
  ].filter(item => item.value > 0);

  const CustomTooltip = ({ active, payload }) => {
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
            {payload[0].value} tasks
          </p>
        </div>
      );
    }
    return null;
  };

  const hasData = data.length > 0;

  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Task Distribution
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Tasks by status
        </p>
      </div>

      {hasData ? (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              style={{ outline: 'none' }}
            >
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color}
                  style={{ outline: 'none' }}
                />
              ))}
            </Pie>
            <Tooltip 
              content={<CustomTooltip />}
              wrapperStyle={{ outline: 'none' }}
              cursor={false}
            />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-64 text-gray-500 dark:text-gray-400">
          <p>No task data available</p>
        </div>
      )}
    </Card>
  );
};

export default TaskStatusChart;