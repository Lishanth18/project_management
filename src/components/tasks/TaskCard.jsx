import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MoreVertical, Edit, Trash2, User } from 'lucide-react';
import { Card, Badge, Avatar, Dropdown, DropdownItem, DropdownDivider } from '@components/common';
import { formatDate, isOverdue, getDaysUntil } from '@utils/date';
import { TASK_STATUS_LABELS, PRIORITY_COLORS } from '@config/constants';
import { getUserById } from '@services/user.service';
import { getProjectById } from '@services/project.service';

const TaskCard = ({ task, onEdit, onDelete }) => {
  const navigate = useNavigate();
  const assignee = task.assigneeId ? getUserById(task.assigneeId) : null;
  const project = getProjectById(task.projectId);

  const getStatusColor = (status) => {
    const colors = {
      backlog: 'secondary',
      todo: 'info',
      in_progress: 'warning',
      in_review: 'primary',
      done: 'success',
    };
    return colors[status] || 'secondary';
  };

  const getDeadlineStatus = () => {
    if (!task.dueDate) return null;
    
    const overdue = isOverdue(task.dueDate);
    const days = getDaysUntil(task.dueDate);

    if (overdue) {
      return { label: 'Overdue', color: 'text-red-600 dark:text-red-400' };
    } else if (days === 0) {
      return { label: 'Due Today', color: 'text-orange-600 dark:text-orange-400' };
    } else if (days === 1) {
      return { label: 'Due Tomorrow', color: 'text-orange-600 dark:text-orange-400' };
    }
    return null;
  };

  const deadlineStatus = getDeadlineStatus();

  const handleCardClick = (e) => {
    if (e.target.closest('.dropdown-trigger')) return;
    navigate(`/tasks/${task.id}`);
  };

  return (
    <Card hoverable className="cursor-pointer" onClick={handleCardClick}>
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate mb-1">
              {task.title}
            </h3>
            {task.description && (
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {task.description}
              </p>
            )}
          </div>

          {/* Actions Dropdown */}
          <div className="dropdown-trigger">
            <Dropdown
              trigger={
                <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                  <MoreVertical className="w-5 h-5 text-gray-500" />
                </button>
              }
              align="right"
            >
              <DropdownItem
                icon={<Edit className="w-4 h-4" />}
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(task);
                }}
              >
                Edit Task
              </DropdownItem>
              <DropdownDivider />
              <DropdownItem
                icon={<Trash2 className="w-4 h-4" />}
                danger
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                }}
              >
                Delete Task
              </DropdownItem>
            </Dropdown>
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={getStatusColor(task.status)} size="sm">
            {TASK_STATUS_LABELS[task.status]}
          </Badge>
          <Badge className={PRIORITY_COLORS[task.priority]} size="sm">
            {task.priority}
          </Badge>
          {project && (
            <Badge variant="secondary" size="sm">
              {project.name}
            </Badge>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
            {task.dueDate && (
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span className={deadlineStatus ? deadlineStatus.color : 'text-gray-600 dark:text-gray-400'}>
                  {deadlineStatus ? deadlineStatus.label : formatDate(task.dueDate)}
                </span>
              </div>
            )}
            {task.estimatedHours && (
              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                <Clock className="w-4 h-4" />
                <span>{task.estimatedHours}h</span>
              </div>
            )}
          </div>

          {assignee && (
            <div className="flex items-center gap-2">
              <Avatar name={assignee.name} size="sm" />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;