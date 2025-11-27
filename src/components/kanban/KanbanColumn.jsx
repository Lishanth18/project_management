import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Badge } from '@components/common';
import KanbanCard from './KanbanCard';
import { useApp } from '@contexts/AppContext';

const KanbanColumn = ({ status, label, tasks, color, onDoubleClickDrop }) => {
  const { draggedTask } = useApp();
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  const taskIds = tasks.map(task => task.id);

  const handleColumnClick = (e) => {
    // If there's a dragged task from double-click, drop it here
    if (draggedTask && e.target.closest('.kanban-column-drop-zone')) {
      onDoubleClickDrop(status);
    }
  };

  // Check if the dragged task can be dropped here (different status)
  const canDropHere = draggedTask && draggedTask.status !== status;

  return (
    <div className="flex flex-col h-full">
      {/* Column Header */}
      <div className="flex items-center justify-between mb-4 px-3">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {label}
          </h3>
          <Badge variant={color} size="sm">
            {tasks.length}
          </Badge>
        </div>
      </div>

      {/* Column Content */}
      <div
        ref={setNodeRef}
        onClick={handleColumnClick}
        className={`
          kanban-column-drop-zone
          flex-1 
          bg-gray-50 dark:bg-gray-900/50 
          rounded-lg 
          p-3 
          space-y-3
          overflow-y-auto
          custom-scrollbar
          min-h-[500px]
          transition-all duration-200
          ${isOver ? 'ring-2 ring-primary-500 bg-primary-50 dark:bg-primary-900/20' : ''}
          ${canDropHere ? 'ring-2 ring-green-500 bg-green-50 dark:bg-green-900/20 cursor-pointer' : ''}
        `}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-gray-500 dark:text-gray-400">
              {draggedTask ? 'Click to drop here' : 'Drop tasks here'}
            </div>
          ) : (
            tasks.map((task) => (
              <KanbanCard 
                key={task.id} 
                task={task}
                isDoubleClickDragMode={!!draggedTask}
              />
            ))
          )}
        </SortableContext>
      </div>
    </div>
  );
};

export default KanbanColumn;