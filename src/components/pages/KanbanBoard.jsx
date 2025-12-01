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
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { Filter, Plus } from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { updateTask } from '@services/task.service';
import { getAllProjects } from '@services/project.service';
import { getAllUsers } from '@services/user.service';
import KanbanColumn from '@components/kanban/KanbanColumn';
import KanbanCard from '@components/kanban/KanbanCard';
import { Button, Select, Loading, Modal } from '@components/common';
import { TaskForm } from '@components/tasks';
import { TASK_STATUS, TASK_STATUS_LABELS } from '@config/constants';
import toast from 'react-hot-toast';
import { generateId } from '@utils/helpers';
import { taskDB } from '@services/indexedDB.service';

const KanbanBoard = () => {
  const { 
    tasks, 
    refreshTasks, 
    draggedTask, 
    dragPosition, 
    startDraggingTask,
    updateDragPosition,
    stopDraggingTask 
  } = useApp();
  const [filteredTasks, setFilteredTasks] = useState([]);
  const [projectFilter, setProjectFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    filterTasks();
    setTimeout(() => setIsLoading(false), 500);
  }, [tasks, projectFilter, assigneeFilter]);

  // Track mouse movement for double-click drag
  useEffect(() => {
    if (!draggedTask) return;

    const handleMouseMove = (e) => {
      updateDragPosition(e.clientX, e.clientY);
    };

    const handleKeyDown = (e) => {
      // Cancel drag on Escape key
      if (e.key === 'Escape') {
        stopDraggingTask();
        toast.info('Drag cancelled');
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [draggedTask, updateDragPosition, stopDraggingTask]);

  const filterTasks = () => {
    let filtered = [...tasks];

    if (projectFilter) {
      filtered = filtered.filter(task => task.projectId === projectFilter);
    }

    if (assigneeFilter) {
      if (assigneeFilter === 'unassigned') {
        filtered = filtered.filter(task => !task.assigneeId);
      } else {
        filtered = filtered.filter(task => task.assigneeId === assigneeFilter);
      }
    }

    setFilteredTasks(filtered);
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
    return filteredTasks.filter(task => task.status === status);
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeTask = filteredTasks.find(t => t.id === active.id);
    const overId = over.id;

    // Check if dragging over a column
    const overColumn = columns.find(col => col.id === overId);
    
    if (overColumn && activeTask.status !== overColumn.id) {
      // Update task status
      const updatedTasks = filteredTasks.map(task =>
        task.id === active.id
          ? { ...task, status: overColumn.id }
          : task
      );
      setFilteredTasks(updatedTasks);
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    setActiveId(null);

    if (!over) return;

    const activeTask = tasks.find(t => t.id === active.id);
    const overId = over.id;

    // Check if dropped on a column
    const overColumn = columns.find(col => col.id === overId);
    
    if (overColumn && activeTask.status !== overColumn.id) {
      // Update task status in database
      updateTask(active.id, { status: overColumn.id });
      refreshTasks();
      toast.success(`Task moved to ${overColumn.label}`);
    }
  };

  // Handle double-click drag and drop
  const handleDoubleClickDrop = (targetStatus) => {
    if (!draggedTask) return;

    const columnLabel = columns.find(col => col.id === targetStatus)?.label;
    
    if (draggedTask.status !== targetStatus) {
      // Update task status
      updateTask(draggedTask.id, { status: targetStatus });
      refreshTasks();
      toast.success(`Task moved to ${columnLabel}`);
    }

    // Stop dragging
    stopDraggingTask();
  };

  // Handle create task for specific column
  const handleCreateTask = (status) => {
    setSelectedStatus(status);
    setIsCreateModalOpen(true);
  };

  const handleSubmitTask = async (data) => {
    try {
      setIsSubmitting(true);
      
      // Process tags if they're a string
      const processedData = {
        ...data,
        status: selectedStatus, // Set the status based on which column was clicked
        tags: typeof data.tags === 'string' 
          ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : data.tags || [],
      };

      const newTask = {
        id: generateId(),
        ...processedData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
        timeSpent: 0,
      };

      await taskDB.add(newTask);
      await refreshTasks();
      
      setIsCreateModalOpen(false);
      setSelectedStatus(null);
      
      const columnLabel = columns.find(col => col.id === selectedStatus)?.label;
      toast.success(`Task added to ${columnLabel}!`);
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const projects = getAllProjects();
  const users = getAllUsers();

  const projectOptions = [
    { value: '', label: 'All Projects' },
    ...projects.map(project => ({
      value: project.id,
      label: project.name,
    })),
  ];

  const assigneeOptions = [
    { value: '', label: 'All Assignees' },
    { value: 'unassigned', label: 'Unassigned' },
    ...users.map(user => ({
      value: user.id,
      label: user.name,
    })),
  ];

  const activeTask = activeId ? filteredTasks.find(t => t.id === activeId) : null;

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6 h-full relative">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Kanban Board
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Drag and drop tasks between columns or double-click a card to pick it up
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-5 h-5" />}
          onClick={() => {
            setSelectedStatus(TASK_STATUS.TODO);
            setIsCreateModalOpen(true);
          }}
        >
          New Task
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-500" />
          <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            options={projectOptions}
            containerClassName="mb-0"
          />

          <Select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            options={assigneeOptions}
            containerClassName="mb-0"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
        <span>Total Tasks: {filteredTasks.length}</span>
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
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 pb-8">
          {columns.map((column) => (
            <KanbanColumn
              key={column.id}
              status={column.id}
              label={column.label}
              tasks={getTasksByStatus(column.id)}
              color={column.color}
              onDoubleClickDrop={handleDoubleClickDrop}
              onCreateTask={handleCreateTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="rotate-3 opacity-90">
              <KanbanCard task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Double-click drag floating card */}
      {draggedTask && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: `${dragPosition.x}px`,
            top: `${dragPosition.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="rotate-6 scale-110 shadow-2xl">
            <KanbanCard task={draggedTask} isDoubleClickDragMode={true} />
          </div>
        </div>
      )}

      {/* Instruction overlay when dragging */}
      {draggedTask && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-6 py-3 rounded-full shadow-lg">
          <p className="text-sm font-medium">
            Click on a column to drop • Press ESC to cancel
          </p>
        </div>
      )}

      {/* Create Task Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedStatus(null);
        }}
        title={`Create Task - ${selectedStatus ? TASK_STATUS_LABELS[selectedStatus] : ''}`}
        size="lg"
      >
        <TaskForm
          onSubmit={handleSubmitTask}
          onCancel={() => {
            setIsCreateModalOpen(false);
            setSelectedStatus(null);
          }}
          isSubmitting={isSubmitting}
        />
      </Modal>
    </div>
  );
};

export default KanbanBoard;