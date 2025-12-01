import { useState } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { Input, Button } from '@components/common';
import { 
  TASK_STATUS, 
  TASK_STATUS_LABELS, 
  PRIORITY, 
  PRIORITY_LABELS 
} from '@config/constants';
import { getAllProjects } from '@services/project.service';
import { getAllUsers } from '@services/user.service';

// Multi-Select Dropdown Component
const MultiSelectDropdown = ({ label, options, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const getDisplayText = () => {
    if (selected.length === 0) return `All ${label}`;
    if (selected.length === 1) {
      const option = options.find(o => o.value === selected[0]);
      return option?.label || `All ${label}`;
    }
    return `${selected.length} selected`;
  };

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-left text-sm text-gray-900 dark:text-white hover:border-primary-400 dark:hover:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors flex items-center justify-between"
      >
        <span className={selected.length === 0 ? 'text-gray-500' : ''}>
          {getDisplayText()}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {options.map((option) => (
              <label
                key={option.value}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={() => toggleOption(option.value)}
                  className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500 focus:ring-2"
                />
                <span className="text-sm text-gray-900 dark:text-white">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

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
  const hasActiveFilters = searchTerm || statusFilter.length > 0 || priorityFilter.length > 0 || projectFilter.length > 0 || assigneeFilter.length > 0;

  const statusOptions = Object.values(TASK_STATUS).map(status => ({
    value: status,
    label: TASK_STATUS_LABELS[status],
  }));

  const priorityOptions = Object.values(PRIORITY).map(priority => ({
    value: priority,
    label: PRIORITY_LABELS[priority],
  }));

  const projects = getAllProjects();
  const projectOptions = projects.map(project => ({
    value: project.id,
    label: project.name,
  }));

  const users = getAllUsers();
  const assigneeOptions = [
    { value: 'unassigned', label: 'Unassigned' },
    ...users.map(user => ({
      value: user.id,
      label: user.name,
    })),
  ];

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      {/* Clear All Button - Only show when filters are active */}
      {hasActiveFilters && (
        <div className="flex justify-end mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            leftIcon={<X className="w-4 h-4" />}
          >
            Clear All
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Search */}
        <div className="lg:col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Search
          </label>
          <Input
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            containerClassName="mb-0"
          />
        </div>

        {/* Status Filter - Multi Select */}
        <MultiSelectDropdown
          label="Status"
          options={statusOptions}
          selected={statusFilter}
          onChange={onStatusChange}
        />

        {/* Priority Filter - Multi Select */}
        <MultiSelectDropdown
          label="Priority"
          options={priorityOptions}
          selected={priorityFilter}
          onChange={onPriorityChange}
        />

        {/* Project Filter - Multi Select */}
        <MultiSelectDropdown
          label="Projects"
          options={projectOptions}
          selected={projectFilter}
          onChange={onProjectChange}
        />
      </div>

      {/* Assignee Filter (Second Row) - Multi Select */}
      <div className="mt-4">
        <MultiSelectDropdown
          label="Assignees"
          options={assigneeOptions}
          selected={assigneeFilter}
          onChange={onAssigneeChange}
        />
      </div>
    </div>
  );
};

export default TaskFilters;