import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Grid, List } from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { usePermissions } from '@hooks';
import { deleteTask } from '@services/task.service';
import { TaskCard, TaskFilters } from '@components/tasks';
import { Button, Modal, ConfirmDialog, EmptyState, Loading } from '@components/common';
import TaskForm from '@components/tasks/TaskForm';
import { createTask, updateTask } from '@services/task.service';
import toast from 'react-hot-toast';
import { ROUTES } from '@config/constants';

const TaskList = () => {
  const navigate = useNavigate();
  const { tasks, refreshTasks } = useApp();
  const permissions = usePermissions();
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState([]);
  const [projectFilter, setProjectFilter] = useState([]);
  const [assigneeFilter, setAssigneeFilter] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  // Filter tasks based on role
  const getFilteredTasks = () => {
    // Viewer can see ALL tasks (read-only)
    // Admin and Manager can see all tasks
    // Member can see only assigned tasks
    let filteredTasks = tasks;

    if (permissions.isMember()) {
      // Members see only tasks assigned to them
      filteredTasks = tasks.filter(task => 
        task.assigneeId === permissions.user?.id
      );
    }
    // Viewers, Admins, and Managers see ALL tasks

    // Apply search and filters
    return filteredTasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesStatus = statusFilter.length === 0 || statusFilter.includes(task.status);
      const matchesPriority = priorityFilter.length === 0 || priorityFilter.includes(task.priority);
      const matchesProject = projectFilter.length === 0 || projectFilter.includes(task.projectId);
      const matchesAssignee = assigneeFilter.length === 0 || 
                             (assigneeFilter.includes('unassigned') && !task.assigneeId) ||
                             assigneeFilter.includes(task.assigneeId);

      return matchesSearch && matchesStatus && matchesPriority && matchesProject && matchesAssignee;
    });
  };

  const filteredTasks = getFilteredTasks();

  const handleCreateTask = async (data) => {
    try {
      setIsSubmitting(true);
      const processedData = {
        ...data,
        tags: typeof data.tags === 'string' 
          ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : data.tags || [],
      };
      createTask(processedData);
      refreshTasks();
      setIsCreateModalOpen(false);
      toast.success('Task created successfully!');
    } catch (error) {
      toast.error('Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateTask = async (data) => {
    try {
      setIsSubmitting(true);
      const processedData = {
        ...data,
        tags: typeof data.tags === 'string' 
          ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : data.tags || [],
      };
      updateTask(selectedTask.id, processedData);
      refreshTasks();
      setIsEditModalOpen(false);
      setSelectedTask(null);
      toast.success('Task updated successfully!');
    } catch (error) {
      toast.error('Failed to update task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (task) => {
    // Check if user can edit this task
    if (!permissions.canEditTask(task)) {
      toast.error('You do not have permission to edit this task');
      return;
    }

    const taskWithStringTags = {
      ...task,
      tags: Array.isArray(task.tags) ? task.tags.join(', ') : task.tags || '',
    };
    setSelectedTask(taskWithStringTags);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (task) => {
    // Check if user can delete this task
    if (!permissions.canDeleteTask()) {
      toast.error('You do not have permission to delete tasks');
      return;
    }

    setTaskToDelete(task);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      deleteTask(taskToDelete.id);
      refreshTasks();
      setIsDeleteDialogOpen(false);
      setTaskToDelete(null);
      toast.success('Task deleted successfully!');
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter([]);
    setPriorityFilter([]);
    setProjectFilter([]);
    setAssigneeFilter([]);
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 ml-5">
            Tasks
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {permissions.isViewer() 
              ? "Browse all tasks (read-only access)" 
              : "Manage your tasks and track progress"}
          </p>
        </div>

        {/* Only show New Task button if user can create tasks (Not Viewer) */}
        {permissions.canCreateTask() && (
          <Button
            variant="primary"
            leftIcon={<Plus className="w-5 h-5" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            New Task
          </Button>
        )}
      </div>

      {/* Filters */}
      <TaskFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        projectFilter={projectFilter}
        onProjectChange={setProjectFilter}
        assigneeFilter={assigneeFilter}
        onAssigneeChange={setAssigneeFilter}
        onClearFilters={handleClearFilters}
      />

      {/* View Toggle */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredTasks.length} of {tasks.length} tasks
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Tasks Grid/List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description={
            searchTerm || statusFilter.length > 0 || priorityFilter.length > 0 || projectFilter.length > 0 || assigneeFilter.length > 0
              ? 'Try adjusting your filters'
              : permissions.isViewer()
                ? 'No tasks available to view'
                : 'Get started by creating your first task'
          }
          actionLabel={permissions.canCreateTask() ? "Create Task" : undefined}
          onAction={permissions.canCreateTask() ? () => setIsCreateModalOpen(true) : undefined}
        />
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Create Task Modal - Only if permitted */}
      {permissions.canCreateTask() && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Task"
          size="lg"
        >
          <TaskForm
            onSubmit={handleCreateTask}
            onCancel={() => setIsCreateModalOpen(false)}
            isSubmitting={isSubmitting}
          />
        </Modal>
      )}

      {/* Edit Task Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedTask(null);
        }}
        title="Edit Task"
        size="lg"
      >
        <TaskForm
          task={selectedTask}
          onSubmit={handleUpdateTask}
          onCancel={() => {
            setIsEditModalOpen(false);
            setSelectedTask(null);
          }}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setTaskToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default TaskList;