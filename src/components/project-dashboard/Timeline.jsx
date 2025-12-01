import { useState, useEffect } from 'react';
import { Card, Badge, Avatar, EmptyState } from '@components/common';
import { Clock, CheckCircle, AlertCircle, GitBranch, MessageSquare } from 'lucide-react';
import { timelineDB, taskDB } from '@services/indexedDB.service';
import { getRelativeTime } from '@utils/date';

const Timeline = ({ projectId }) => {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTimeline();
  }, [projectId]);

  const loadTimeline = async () => {
    try {
      setIsLoading(true);
      
      // Get all tasks for this project
      const tasks = await taskDB.getByProject(projectId);
      
      // Convert tasks into timeline events
      const timelineEvents = [];
      
      tasks.forEach(task => {
        // Task created event
        timelineEvents.push({
          id: `task-created-${task.id}`,
          type: 'task_created',
          title: 'Task Created',
          description: task.title,
          timestamp: task.createdAt,
          icon: GitBranch,
          color: 'blue',
        });

        // Task completed event
        if (task.status === 'done' && task.updatedAt) {
          timelineEvents.push({
            id: `task-completed-${task.id}`,
            type: 'task_completed',
            title: 'Task Completed',
            description: task.title,
            timestamp: task.updatedAt,
            icon: CheckCircle,
            color: 'green',
          });
        }

        // Comments as events
        if (task.comments && task.comments.length > 0) {
          task.comments.forEach(comment => {
            timelineEvents.push({
              id: `comment-${comment.id}`,
              type: 'comment',
              title: 'Comment Added',
              description: `${comment.userName}: ${comment.content}`,
              timestamp: comment.createdAt,
              icon: MessageSquare,
              color: 'purple',
            });
          });
        }
      });

      // Sort by timestamp (newest first)
      timelineEvents.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setEvents(timelineEvents);
    } catch (error) {
      console.error('Error loading timeline:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getEventColor = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
      green: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
      orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
      purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
      red: 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400',
    };
    return colors[color] || colors.blue;
  };

  if (isLoading) {
    return (
      <Card>
        <div className="p-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">Loading timeline...</p>
        </div>
      </Card>
    );
  }

  if (events.length === 0) {
    return (
      <Card>
        <EmptyState
          icon={Clock}
          title="No activity yet"
          description="Timeline events will appear here as work progresses"
        />
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
            Project Timeline
          </h3>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />

            {/* Timeline events */}
            <div className="space-y-6">
              {events.map((event, index) => {
                const Icon = event.icon;
                return (
                  <div key={event.id} className="relative flex gap-4">
                    {/* Icon */}
                    <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${getEventColor(event.color)} z-10`}>
                      <Icon className="w-5 h-5" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 pb-8">
                      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {event.title}
                          </h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {getRelativeTime(event.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {event.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <div className="p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Events</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{events.length}</p>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tasks Created</p>
            <p className="text-2xl font-bold text-blue-600">
              {events.filter(e => e.type === 'task_created').length}
            </p>
          </div>
        </Card>
        <Card>
          <div className="p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tasks Completed</p>
            <p className="text-2xl font-bold text-green-600">
              {events.filter(e => e.type === 'task_completed').length}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Timeline;