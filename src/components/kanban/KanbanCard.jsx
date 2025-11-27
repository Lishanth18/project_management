import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Clock, GripVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, Avatar } from '@components/common';
import { formatDate, isOverdue } from '@utils/date';
import { PRIORITY_COLORS } from '@config/constants';
import { getUserById } from '@services/user.service';
import { useApp } from '@contexts/AppContext';

const KanbanCard = ({ task, isDoubleClickDragMode = false }) => {
  const navigate = useNavigate();
  const { startDraggingTask, draggedTask } = useApp();
  const assignee = task.assigneeId ? getUserById(task.assigneeId) : null;

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleClick = (e) => {
    // Don't navigate if dragging
    if (isDragging) return;
    
    // Don't navigate if in double-click drag mode
    if (isDoubleClickDragMode) return;
    
    navigate(`/tasks/${task.id}`);
  };

  const handleDoubleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Start double-click drag mode
    startDraggingTask(task);
  };

  const overdue = task.dueDate && isOverdue(task.dueDate);
  
  // Check if this card is being dragged in double-click mode
  const isBeingDragged = draggedTask?.id === task.id;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        bg-white dark:bg-gray-800 
        border border-gray-200 dark:border-gray-700 
        rounded-lg p-3 
        hover:border-primary-300 dark:hover:border-primary-600 
        hover:shadow-md
        transition-all duration-200
        cursor-pointer
        group
        ${isBeingDragged ? 'opacity-30' : ''}
      `}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* Drag Handle */}
      <div className="flex items-start gap-2">
        <button
          className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="w-4 h-4 text-gray-400" />
        </button>

        <div className="flex-1 min-w-0">
          {/* Title */}
          <h3 className="font-medium text-gray-900 dark:text-white mb-2 line-clamp-2">
            {task.title}
          </h3>

          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap mb-3">
            <Badge className={PRIORITY_COLORS[task.priority]} size="sm">
              {task.priority}
            </Badge>
            {overdue && (
              <Badge variant="danger" size="sm">
                Overdue
              </Badge>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-xs">
            {task.dueDate && (
              <div className={`flex items-center gap-1 ${overdue ? 'text-red-600 dark:text-red-400' : 'text-gray-500'}`}>
                <Calendar className="w-3 h-3" />
                <span>{formatDate(task.dueDate)}</span>
              </div>
            )}
            
            {task.estimatedHours && (
              <div className="flex items-center gap-1 text-gray-500">
                <Clock className="w-3 h-3" />
                <span>{task.estimatedHours}h</span>
              </div>
            )}

            {assignee && (
              <Avatar name={assignee.name} size="xs" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default KanbanCard;