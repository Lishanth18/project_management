import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Users, MoreVertical, Edit, Trash2, Plus, Eye } from 'lucide-react';
import { Badge, Avatar, Dropdown, DropdownItem, DropdownDivider, Modal } from '@components/common';
import { TaskForm } from '@components/tasks';
import { formatDate } from '@utils/date';
import { PROJECT_STATUS_LABELS, PRIORITY_COLORS } from '@config/constants';
import { getProjectTeamMembers } from '@services/project.service';
import { createTask } from '@services/task.service';
import { generateId } from '@utils/helpers';
import { usePermissions } from '@hooks';
import toast from 'react-hot-toast';

const ProjectCard = ({ project, onEdit, onDelete, onTaskAdded }) => {
  const navigate = useNavigate();
  const permissions = usePermissions();
  const [teamMembers, setTeamMembers] = useState([]);
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadTeamMembers();
  }, [project.id]);

  const loadTeamMembers = async () => {
    try {
      const members = await getProjectTeamMembers(project.id);
      setTeamMembers(members);
    } catch (error) {
      console.error('Error loading team members:', error);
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

  const handleCardClick = () => {
    navigate(`/projects/${project.id}`);
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    onEdit(project);
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    onDelete(project);
  };

  const handleAddTaskClick = (e) => {
    e.stopPropagation();
    setIsAddTaskModalOpen(true);
  };

  const handleCreateTask = async (taskData) => {
    try {
      setIsSubmitting(true);
      const processedData = {
        ...taskData,
        tags: typeof taskData.tags === 'string' 
          ? taskData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
          : taskData.tags || [],
      };

      const newTask = {
        id: generateId(),
        ...processedData,
        projectId: project.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        comments: [],
        timeSpent: 0,
      };

      const { taskDB } = await import('@services/indexedDB.service');
      await taskDB.add(newTask);

      const { updateProjectCompletion } = await import('@services/project.service');
      await updateProjectCompletion(project.id);

      setIsAddTaskModalOpen(false);
      toast.success('Task added to project successfully!');

      if (onTaskAdded) {
        onTaskAdded();
      }
    } catch (error) {
      console.error('Error creating task:', error);
      toast.error('Failed to create task');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check edit permission for this specific project
  const canEdit = permissions.canEditProject(project);
  const canDelete = permissions.canDeleteProject();
  const canAddTask = permissions.canCreateTask();

  // Viewers can only view
  const isViewerMode = permissions.isViewer();

  return (
    <>
      <div 
        onClick={handleCardClick}
        className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 cursor-pointer hover:shadow-md hover:border-primary-300 dark:hover:border-primary-600 transition-all duration-200 group"
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                  {project.name}
                </h3>
                {isViewerMode && (
                  <Eye className="w-4 h-4 text-gray-400 flex-shrink-0" title="Read-only" />
                )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                {project.description}
              </p>
            </div>

            {/* Actions Dropdown - Hide from viewers or show limited options */}
            {(canEdit || canDelete || canAddTask) && (
              <div onClick={(e) => e.stopPropagation()}>
                <Dropdown
                  trigger={
                    <button 
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical className="w-5 h-5 text-gray-500" />
                    </button>
                  }
                  align="right"
                >
                  {canAddTask && (
                    <>
                      <DropdownItem
                        icon={<Plus className="w-4 h-4" />}
                        onClick={handleAddTaskClick}
                      >
                        Add Task
                      </DropdownItem>
                      <DropdownDivider />
                    </>
                  )}
                  
                  {canEdit && (
                    <>
                      <DropdownItem
                        icon={<Edit className="w-4 h-4" />}
                        onClick={handleEditClick}
                      >
                        Edit Project
                      </DropdownItem>
                      <DropdownDivider />
                    </>
                  )}
                  
                  {canDelete && (
                    <DropdownItem
                      icon={<Trash2 className="w-4 h-4" />}
                      danger
                      onClick={handleDeleteClick}
                    >
                      Delete Project
                    </DropdownItem>
                  )}
                </Dropdown>
              </div>
            )}
          </div>

          {/* Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={getStatusColor(project.status)}>
              {PROJECT_STATUS_LABELS[project.status]}
            </Badge>
            <Badge className={PRIORITY_COLORS[project.priority]}>
              {project.priority}
            </Badge>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600 dark:text-gray-400">Progress</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {project.completionPercentage || 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${project.completionPercentage || 0}%` }}
              />
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(project.endDate)}</span>
            </div>

            <div className="flex items-center gap-1">
              <Users className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              <div className="flex -space-x-2">
                {teamMembers.slice(0, 3).map((member) => (
                  <Avatar
                    key={member.id}
                    name={member.name}
                    size="sm"
                    className="ring-2 ring-white dark:ring-gray-800"
                  />
                ))}
                {teamMembers.length > 3 && (
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-400 ring-2 ring-white dark:ring-gray-800">
                    +{teamMembers.length - 3}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Add Task Button - Show on hover for users with permission */}
          {canAddTask && (
            <div 
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={handleAddTaskClick}
                className="w-full mt-2 px-3 py-2 text-sm font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-100 dark:hover:bg-primary-900/30 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add Task Modal */}
      {canAddTask && (
        <Modal
          isOpen={isAddTaskModalOpen}
          onClose={() => setIsAddTaskModalOpen(false)}
          title={`Add Task to ${project.name}`}
          size="lg"
        >
          <TaskForm
            task={{ projectId: project.id }}
            onSubmit={handleCreateTask}
            onCancel={() => setIsAddTaskModalOpen(false)}
            isSubmitting={isSubmitting}
          />
        </Modal>
      )}
    </>
  );
};

export default ProjectCard;