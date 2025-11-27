import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Calendar, 
  Users, 
  CheckCircle2,
  Clock,
  Plus 
} from 'lucide-react';
import { getProjectById, updateProject, deleteProject } from '@services/project.service';
import { getTasksByProject } from '@services/task.service';
import { getUserById } from '@services/user.service';
import { useApp } from '@contexts/AppContext';
import { 
  Button, 
  Card, 
  Badge, 
  Avatar, 
  Modal, 
  ConfirmDialog, 
  Loading, 
  EmptyState 
} from '@components/common';
import { ProjectForm } from '@components/projects';
import { formatDate } from '@utils/date';
import { 
  PROJECT_STATUS_LABELS, 
  PRIORITY_COLORS, 
  TASK_STATUS_LABELS,
  ROUTES 
} from '@config/constants';
import toast from 'react-hot-toast';

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshProjects } = useApp();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadProjectData();
  }, [id]);

  const loadProjectData = () => {
    setIsLoading(true);
    const projectData = getProjectById(id);
    
    if (!projectData) {
      toast.error('Project not found');
      navigate(ROUTES.PROJECTS);
      return;
    }

    const projectTasks = getTasksByProject(id);
    
    setProject(projectData);
    setTasks(projectTasks);
    setIsLoading(false);
  };

  const handleUpdate = async (data) => {
    try {
      setIsSubmitting(true);
      updateProject(id, data);
      refreshProjects();
      loadProjectData();
      setIsEditModalOpen(false);
      toast.success('Project updated successfully!');
    } catch (error) {
      toast.error('Failed to update project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      deleteProject(id);
      refreshProjects();
      toast.success('Project deleted successfully!');
      navigate(ROUTES.PROJECTS);
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      active: 'success',
      on_hold: 'warning',
      completed: 'info',
      archived: 'secondary',
    };
    return colors[status] || 'secondary';
  };

  if (isLoading) {
    return <Loading />;
  }

  if (!project) {
    return null;
  }

  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const totalTasks = tasks.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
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

          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {project.name}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {project.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4">
            <Badge variant={getStatusColor(project.status)}>
              {PROJECT_STATUS_LABELS[project.status]}
            </Badge>
            <Badge className={PRIORITY_COLORS[project.priority]}>
              {project.priority}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-2">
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

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Progress</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {project.completionPercentage}%
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Tasks</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {completedTasks}/{totalTasks}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <Users className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Team</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {project.teamMembers?.length || 0}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Due Date</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white">
                {formatDate(project.endDate)}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timeline */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Timeline
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">Start Date</span>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(project.startDate)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600 dark:text-gray-400">End Date</span>
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {formatDate(project.endDate)}
                </span>
              </div>
            </div>
          </Card>

          {/* Tasks */}
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Tasks ({tasks.length})
              </h2>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => navigate(ROUTES.TASK_CREATE)}
              >
                Add Task
              </Button>
            </div>

            {tasks.length === 0 ? (
              <EmptyState
                title="No tasks yet"
                description="Start by adding tasks to this project"
                actionLabel="Add Task"
                onAction={() => navigate(ROUTES.TASK_CREATE)}
              />
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-300 dark:hover:border-primary-600 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-gray-900 dark:text-white truncate">
                          {task.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" size="sm">
                            {TASK_STATUS_LABELS[task.status]}
                          </Badge>
                          <Badge className={PRIORITY_COLORS[task.priority]} size="sm">
                            {task.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Team Members */}
          <Card>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Team Members
            </h2>
            {project.teamMembers && project.teamMembers.length > 0 ? (
              <div className="space-y-3">
                {project.teamMembers.map((memberId) => {
                  const user = getUserById(memberId);
                  return user ? (
                    <div key={memberId} className="flex items-center gap-3">
                      <Avatar name={user.name} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user.role}
                        </p>
                      </div>
                    </div>
                  ) : null;
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No team members assigned
              </p>
            )}
          </Card>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Project"
        size="lg"
      >
        <ProjectForm
          project={project}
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
        title="Delete Project"
        message={`Are you sure you want to delete "${project.name}"? This will also delete all associated tasks. This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default ProjectDetail;