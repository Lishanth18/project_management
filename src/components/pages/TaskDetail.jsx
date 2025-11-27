import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Calendar, 
  Clock,
  User,
  FolderKanban,
  CheckCircle2
} from 'lucide-react';
import { getTaskById, updateTask, deleteTask, addTaskComment } from '@services/task.service';
import { getProjectById } from '@services/project.service';
import { getUserById } from '@services/user.service';
import { useApp } from '@contexts/AppContext';
import { 
  Button, 
  Card, 
  Badge, 
  Avatar, 
  Modal, 
  ConfirmDialog, 
  Loading 
} from '@components/common';
import { TaskForm, TaskComments } from '@components/tasks';
import { formatDate } from '@utils/date';
import { 
  TASK_STATUS_LABELS, 
  PRIORITY_COLORS,
  TASK_STATUS,
  ROUTES 
} from '@config/constants';
import toast from 'react-hot-toast';

const TaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshTasks } = useApp();
  const [task, setTask] = useState(null);
  const [project, setProject] = useState(null);
  const [assignee, setAssignee] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadTaskData();
  }, [id]);

  const loadTaskData = () => {
    setIsLoading(true);
    const taskData = getTaskById(id);
    
    if (!taskData) {
      toast.error('Task not found');
      navigate(ROUTES.TASKS);
      return;
    }

    const projectData = getProjectById(taskData.projectId);
    const assigneeData = taskData.assigneeId ? getUserById(taskData.assigneeId) : null;
    
    setTask(taskData);
    setProject(projectData);
    setAssignee(assigneeData);
    setIsLoading(false);
  };

  const handleUpdate = async (data) => {
    try {
      setIsSubmitting(true);
      const processedData = {
        ...data,
        tags: typeof data.tags === 'string' 
          ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : data.tags || [],
      };
      updateTask(id, processedData);
      refreshTasks();
      loadTaskData();
      setIsEditModalOpen(false);
      toast.success('Task updated successfully!');
    } catch (error) {
      toast.error('Failed to update task');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      deleteTask(id);
      refreshTasks();
      toast.success('Task deleted successfully!');
      navigate(ROUTES.TASKS);
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleMarkComplete = () => {
    updateTask(id, { status: TASK_STATUS.DONE });
    refreshTasks();
    loadTaskData();
    toast.success('Task marked as complete!');
  };

  const handleAddComment = async (commentData) => {
    try {
      addTaskComment(id, commentData);
      loadTaskData();
      toast.success('Comment added!');
    } catch (error) {
      toast.error('Failed to add comment');
      throw error;
    }
  };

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

  if (isLoading) {
    return <Loading />;
  }

  if (!task) {
    return null;
  }

  // Convert tags array to string for form
  const taskWithStringTags = {
    ...task,
    tags: Array.isArray(task.tags) ? task.tags.join(', ') : task.tags || '',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate(ROUTES.TASKS)}
            className="mb-4"
          >
            Back to Tasks
          </Button>

          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {task.title}
              </h1>
              {task.description && (
                <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                  {task.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <Badge variant={getStatusColor(task.status)}>
              {TASK_STATUS_LABELS[task.status]}
            </Badge>
            <Badge className={PRIORITY_COLORS[task.priority]}>
              {task.priority}
            </Badge>
            {task.tags && task.tags.length > 0 && 
              task.tags.map((tag, index) => (
                <Badge key={index} variant="secondary" size="sm">
                  {tag}
                </Badge>
              ))
            }
          </div>
        </div>

        <div className="flex items-center gap-2">
          {task.status !== TASK_STATUS.DONE && (
            <Button
              variant="success"
              leftIcon={<CheckCircle2 className="w-4 h-4" />}
              onClick={handleMarkComplete}
            >
              Mark Complete
            </Button>
          )}
          <Button
            variant="secondary"
            leftIcon={<Edit className="w-4 h-4" />}
            onClick={() => setIsEditModalOpen(true)}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            leftIcon={<Trash2 className="w-4 h-4" />}
            onClick={() => setIsDeleteDialogOpen(true)}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Details Card */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Details
            </h2>
            <div className="space-y-3">
              {project && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Project</span>
                  </div>
                  <button
                    onClick={() => navigate(`/projects/${project.id}`)}
                    className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {project.name}
                  </button>
                </div>
              )}
              
              {assignee && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Assignee</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Avatar name={assignee.name} size="xs" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {assignee.name}
                    </span>
                  </div>
                </div>
              )}

              {task.dueDate && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Due Date</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatDate(task.dueDate)}
                  </span>
                </div>
              )}

              {task.estimatedHours && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Estimated Hours</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {task.estimatedHours}h
                  </span>
                </div>
              )}

              {task.timeSpent > 0 && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Time Spent</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {task.timeSpent}h
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* Comments */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Comments ({task.comments?.length || 0})
            </h2>
            <TaskComments 
              comments={task.comments || []} 
              onAddComment={handleAddComment}
            />
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Activity Card */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Activity
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-600 dark:text-gray-400">Created</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {formatDate(task.createdAt)}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400">Last Updated</p>
                <p className="text-gray-900 dark:text-white font-medium">
                  {formatDate(task.updatedAt)}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Task"
        size="lg"
      >
        <TaskForm
          task={taskWithStringTags}
          onSubmit={handleUpdate}
          onCancel={() => setIsEditModalOpen(false)}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default TaskDetail;