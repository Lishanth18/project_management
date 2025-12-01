import { useState, useEffect } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import { taskDB } from '@services/indexedDB.service';
import KanbanColumn from '@components/kanban/KanbanColumn';
import KanbanCard from '@components/kanban/KanbanCard';
import { Button, Modal } from '@components/common';
import { TaskForm } from '@components/tasks';
import { TASK_STATUS, TASK_STATUS_LABELS } from '@config/constants';
import toast from 'react-hot-toast';
import { generateId } from '@utils/helpers';

const ProjectKanban = ({ projectId }) => {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [draggedTask, setDraggedTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    loadTasks();
  }, [projectId]);

  const loadTasks = async () => {
    try {
      setIsLoading(true);
      const projectTasks = await taskDB.getByProject(projectId);
      setTasks(projectTasks);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    { 
      id: TASK_STATUS.BACKLOG, 
      label: TASK_STATUS_LABELS[TASK_STATUS.BACKLOG], 
      color: 'secondary' 
    },
    { 
      id: TASK_STATUS.TODO, 
      label: TASK_STATUS_LABELS[TASK_STATUS.TODO], 
      color: 'info' 
    },
    { 
      id: TASK_STATUS.IN_PROGRESS, 
      label: TASK_STATUS_LABELS[TASK_STATUS.IN_PROGRESS], 
      color: 'warning' 
    },
    { 
      id: TASK_STATUS.IN_REVIEW, 
      label: TASK_STATUS_LABELS[TASK_STATUS.IN_REVIEW], 
      color: 'primary' 
    },
    { 
      id: TASK_STATUS.DONE, 
      label: TASK_STATUS_LABELS[TASK_STATUS.DONE], 
      color: 'success' 
    },
  ];

  const getTasksByStatus = (status) => {
    return tasks.filter(task => task.status === status);
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
    const task = tasks.find(t => t.id === event.active.id);
    setDraggedTask(task);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeTask = tasks.find(t => t.id === active.id);
    const overId = over.id;

    // Check if dragging over a column
    const overColumn = columns.find(col => col.id === overId);
    
    if (overColumn && activeTask && activeTask.status !== overColumn.id) {
      // Optimistically update UI
      setTasks(prevTasks =>
        prevTasks.map(task =>
          task.id === active.id
            ? { ...task, status: overColumn.id }
            : task
        )
      );
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    setActiveId(null);
    setDraggedTask(null);

    if (!over) return;

    const activeTask = tasks.find(t => t.id === active.id);
    const overId = over.id;

    // Check if dropped on a column
    const overColumn = columns.find(col => col.id === overId);
    
    if (overColumn && activeTask && activeTask.status !== overColumn.id) {
      try {
        // Update in IndexedDB
        const updatedTask = { ...activeTask, status: overColumn.id, updatedAt: new Date().toISOString() };
        await taskDB.update(updatedTask);
        
        // Reload tasks to ensure consistency
        await loadTasks();
        
        toast.success(`Task moved to ${overColumn.label}`);
      } catch (error) {
        console.error('Error updating task:', error);
        toast.error('Failed to move task');
        // Revert on error
        await loadTasks();
      }
    }
  };

  const handleCreateTask = async (data) => {
    try {
      const newTask = {
        id: generateId(),
        ...data,
        projectId: projectId,
        tags: typeof data.tags === 'string' 
          ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : data.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
        timeSpent: 0,
      };

      await taskDB.add(newTask);
      await loadTasks();
      setIsCreateModalOpen(false);
      toast.success('Task created successfully!');
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task');
    }
  };

  const handleDoubleClickDrop = async (targetStatus) => {
    if (!draggedTask) return;

    const columnLabel = columns.find(col => col.id === targetStatus)?.label;
    
    if (draggedTask.status !== targetStatus) {
      try {
        const updatedTask = { ...draggedTask, status: targetStatus, updatedAt: new Date().toISOString() };
        await taskDB.update(updatedTask);
        await loadTasks();
        toast.success(`Task moved to ${columnLabel}`);
      } catch (error) {
        console.error('Error updating task:', error);
        toast.error('Failed to move task');
      }
    }

    setDraggedTask(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500 dark:text-gray-400">Loading tasks...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Project Kanban Board
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Drag and drop tasks between columns
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus className="w-5 h-5" />}
          onClick={() => setIsCreateModalOpen(true)}
        >
          New Task
        </Button>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
        <span>Total Tasks: {tasks.length}</span>
        {columns.map(col => (
          <span key={col.id}>
            {col.label}: {getTasksByStatus(col.id).length}
          </span>
        ))}
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              status={column.id}
              label={column.label}
              tasks={getTasksByStatus(column.id)}
              color={column.color}
              onDoubleClickDrop={handleDoubleClickDrop}
            />
          ))}
        </div>

        <DragOverlay>
          {activeId && draggedTask ? (
            <div className="rotate-3 opacity-90">
              <KanbanCard task={draggedTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Create Task Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Task"
        size="lg"
      >
        <TaskForm
          task={{ projectId: projectId }}
          onSubmit={handleCreateTask}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default ProjectKanban;