import { useNavigate } from 'react-router-dom';
import { Calendar, Users, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { Card, Badge, Avatar, Dropdown, DropdownItem, DropdownDivider } from '@components/common';
import { formatDate } from '@utils/date';
import { PROJECT_STATUS_LABELS, PRIORITY_COLORS } from '@config/constants';

const ProjectCard = ({ project, onEdit, onDelete }) => {
  const navigate = useNavigate();

  const getStatusColor = (status) => {
    const colors = {
      active: 'success',
      on_hold: 'warning',
      completed: 'info',
      archived: 'secondary',
    };
    return colors[status] || 'secondary';
  };

  const handleCardClick = (e) => {
    // Don't navigate if clicking on dropdown or actions
    if (e.target.closest('.dropdown-trigger')) return;
    navigate(`/projects/${project.id}`);
  };

  return (
    <Card hoverable className="cursor-pointer" onClick={handleCardClick}>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate mb-1">
              {project.name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
              {project.description}
            </p>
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
                  onEdit(project);
                }}
              >
                Edit Project
              </DropdownItem>
              <DropdownDivider />
              <DropdownItem
                icon={<Trash2 className="w-4 h-4" />}
                danger
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(project);
                }}
              >
                Delete Project
              </DropdownItem>
            </Dropdown>
          </div>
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
              {project.completionPercentage}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-primary-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${project.completionPercentage}%` }}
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
              {project.teamMembers?.slice(0, 3).map((memberId, index) => (
                <Avatar
                  key={memberId}
                  name={`User ${index + 1}`}
                  size="sm"
                  className="ring-2 ring-white dark:ring-gray-800"
                />
              ))}
              {project.teamMembers?.length > 3 && (
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-medium text-gray-600 dark:text-gray-400 ring-2 ring-white dark:ring-gray-800">
                  +{project.teamMembers.length - 3}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ProjectCard;