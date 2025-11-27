import { Search, Filter, X } from 'lucide-react';
import { Input, Select, Button } from '@components/common';
import { 
  TASK_STATUS, 
  TASK_STATUS_LABELS, 
  PRIORITY, 
  PRIORITY_LABELS 
} from '@config/constants';
import { getAllProjects } from '@services/project.service';
import { getAllUsers } from '@services/user.service';

const TaskFilters = ({ 
  searchTerm, 
  onSearchChange, 
  statusFilter, 
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  projectFilter,
  onProjectChange,
  assigneeFilter,
  onAssigneeChange,
  onClearFilters 
}) => {
  const hasActiveFilters = searchTerm || statusFilter || priorityFilter || projectFilter || assigneeFilter;

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...Object.values(TASK_STATUS).map(status => ({
      value: status,
      label: TASK_STATUS_LABELS[status],
    })),
  ];

  const priorityOptions = [
    { value: '', label: 'All Priorities' },
    ...Object.values(PRIORITY).map(priority => ({
      value: priority,
      label: PRIORITY_LABELS[priority],
    })),
  ];

  const projects = getAllProjects();
  const projectOptions = [
    { value: '', label: 'All Projects' },
    ...projects.map(project => ({
      value: project.id,
      label: project.name,
    })),
  ];

  const users = getAllUsers();
  const assigneeOptions = [
    { value: '', label: 'All Assignees' },
    { value: 'unassigned', label: 'Unassigned' },
    ...users.map(user => ({
      value: user.id,
      label: user.name,
    })),
  ];

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-500" />
        <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            leftIcon={<X className="w-4 h-4" />}
            className="ml-auto"
          >
            Clear All
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="lg:col-span-2">
          <Input
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            containerClassName="mb-0"
          />
        </div>

        {/* Status Filter */}
        <Select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          options={statusOptions}
          containerClassName="mb-0"
        />

        {/* Priority Filter */}
        <Select
          value={priorityFilter}
          onChange={(e) => onPriorityChange(e.target.value)}
          options={priorityOptions}
          containerClassName="mb-0"
        />

        {/* Project Filter */}
        <Select
          value={projectFilter}
          onChange={(e) => onProjectChange(e.target.value)}
          options={projectOptions}
          containerClassName="mb-0"
        />
      </div>

      {/* Assignee Filter (Second Row) */}
      <div className="mt-4">
        <Select
          value={assigneeFilter}
          onChange={(e) => onAssigneeChange(e.target.value)}
          options={assigneeOptions}
          containerClassName="mb-0"
        />
      </div>
    </div>
  );
};

export default TaskFilters;