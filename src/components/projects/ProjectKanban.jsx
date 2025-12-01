import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { KanbanColumn, KanbanCard } from '@components/kanban';
import { Button, Modal, Loading } from '@components/common';
import { TaskForm } from '@components/tasks';
import { useApp } from '@contexts/AppContext';
import { getProjectById } from '@services/project.service';
import { updateTask, createTask } from '@services/task.service';
import { TASK_STATUS, TASK_STATUS_LABELS, ROUTES } from '@config/constants';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ProjectKanban = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, refreshTasks, draggedTask, stopDraggingTask } = useApp();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeId, setActiveId] = useState(null);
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
    loadProjectData();
  }, [id]);

  const loadProjectData = () => {
    const projectData = getProjectById(id);
    if (!projectData) {
      toast.error('Project not found');
      navigate(ROUTES.PROJECTS);
      return;
    }
    setProject(projectData);
    setIsLoading(false);
  };

  // Filter tasks for this project
  const projectTasks = tasks.filter(task => task.projectId === id);

  // Group tasks by status
  const tasksByStatus = {
    [TASK_STATUS.BACKLOG]: projectTasks.filter(t => t.status === TASK_STATUS.BACKLOG),
    [TASK_STATUS.TODO]: projectTasks.filter(t => t.status === TASK_STATUS.TODO),
    [TASK_STATUS.IN_PROGRESS]: projectTasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS),
    [TASK_STATUS.IN_REVIEW]: projectTasks.filter(t => t.status === TASK_STATUS.IN_REVIEW),
    [TASK_STATUS.DONE]: projectTasks.filter(t => t.status === TASK_STATUS.DONE),
  };

  const columns = [
    { status: TASK_STATUS.BACKLOG, label: TASK_STATUS_LABELS[TASK_STATUS.BACKLOG], color: 'secondary' },
    { status: TASK_STATUS.TODO, label: TASK_STATUS_LABELS[TASK_STATUS.TODO], color: 'info' },
    { status: TASK_STATUS.IN_PROGRESS, label: TASK_STATUS_LABELS[TASK_STATUS.IN_PROGRESS], color: 'warning' },
    { status: TASK_STATUS.IN_REVIEW, label: TASK_STATUS_LABELS[TASK_STATUS.IN_REVIEW], color: 'primary' },
    { status: TASK_STATUS.DONE, label: TASK_STATUS_LABELS[TASK_STATUS.DONE], color: 'success' },
  ];

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeTask = projectTasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Check if dragging over a column (not another task)
    const overColumn = columns.find(col => col.status === over.id);
    if (overColumn && activeTask.status !== overColumn.status) {
      updateTask(activeTask.id, { status: overColumn.status });
      refreshTasks();
    }
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeTask = projectTasks.find(t => t.id === active.id);
    if (!activeTask) return;

    // Check if dropped on a column
    const overColumn = columns.find(col => col.status === over.id);
    if (overColumn) {
      if (activeTask.status !== overColumn.status) {
        updateTask(activeTask.id, { status: overColumn.status });
        refreshTasks();
        toast.success(`Task moved to ${overColumn.label}`);
      }
      return;
    }

    // Check if dropped on another task
    const overTask = projectTasks.find(t => t.id === over.id);
    if (overTask && activeTask.status === overTask.status) {
      const oldIndex = tasksByStatus[activeTask.status].findIndex(t => t.id === active.id);
      const newIndex = tasksByStatus[activeTask.status].findIndex(t => t.id === over.id);
      
      // Reorder tasks (this would need backend support for ordering)
      const reorderedTasks = arrayMove(tasksByStatus[activeTask.status], oldIndex, newIndex);
      // Here you would typically update the order in your backend
    }
  };

  const handleDoubleClickDrop = (status) => {
    if (!draggedTask) return;
    
    updateTask(draggedTask.id, { status });
    refreshTasks();
    stopDraggingTask();
    toast.success(`Task moved to ${TASK_STATUS_LABELS[status]}`);
  };

  const handleCreateTask = (status) => {
    setSelectedStatus(status);
    setIsCreateModalOpen(true);
  };

  const handleSubmitTask = async (data) => {
    try {
      setIsSubmitting(true);
      const processedData = {
        ...data,
        status: selectedStatus,
        projectId: id,
        tags: typeof data.tags === 'string' 
          ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : data.tags || [],
      };
      createTask(processedData);
      refreshTasks();
      setIsCreateModalOpen(false);
      setSelectedStatus(null);
      toast.success('Task created successfully!');
    } catch (error) {
      toast.error('Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <Loading />;
  }

  const activeTask = activeId ? projectTasks.find(t => t.id === activeId) : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate(ROUTES.PROJECTS)}
            className="mb-4"
          >
            Back to Projects
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {project?.name} - Kanban Board
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Drag and drop tasks between columns
          </p>
        </div>
      </div>

      {/* Task Counts */}
      <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
        <span>Total Tasks: {projectTasks.length}</span>
        <span>Backlog: {tasksByStatus[TASK_STATUS.BACKLOG].length}</span>
        <span>To Do: {tasksByStatus[TASK_STATUS.TODO].length}</span>
        <span>In Progress: {tasksByStatus[TASK_STATUS.IN_PROGRESS].length}</span>
        <span>In Review: {tasksByStatus[TASK_STATUS.IN_REVIEW].length}</span>
        <span>Done: {tasksByStatus[TASK_STATUS.DONE].length}</span>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-5 gap-4 h-[calc(100vh-300px)]">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              label={column.label}
              tasks={tasksByStatus[column.status]}
              color={column.color}
              onDoubleClickDrop={handleDoubleClickDrop}
              onCreateTask={handleCreateTask}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="opacity-90">
              <KanbanCard task={activeTask} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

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
          defaultProjectId={id}
        />
      </Modal>
    </div>
  );
};

export default ProjectKanban;