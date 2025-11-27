import { Search, Filter, X } from 'lucide-react';
import { Input, Select, Button } from '@components/common';
import { PROJECT_STATUS, PROJECT_STATUS_LABELS, PRIORITY, PRIORITY_LABELS } from '@config/constants';

const ProjectFilters = ({ 
  searchTerm, 
  onSearchChange, 
  statusFilter, 
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  onClearFilters 
}) => {
  const hasActiveFilters = searchTerm || statusFilter || priorityFilter;

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    ...Object.values(PROJECT_STATUS).map(status => ({
      value: status,
      label: PROJECT_STATUS_LABELS[status],
    })),
  ];

  const priorityOptions = [
    { value: '', label: 'All Priorities' },
    ...Object.values(PRIORITY).map(priority => ({
      value: priority,
      label: PRIORITY_LABELS[priority],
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <Input
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
          containerClassName="mb-0"
        />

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
      </div>
    </div>
  );
};

export default ProjectFilters;