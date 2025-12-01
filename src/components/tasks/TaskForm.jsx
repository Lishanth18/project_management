import { useForm } from 'react-hook-form';
import { Input, Textarea, Select, Button } from '@components/common';
import { 
  TASK_STATUS, 
  TASK_STATUS_LABELS, 
  PRIORITY, 
  PRIORITY_LABELS 
} from '@config/constants';
import { getAllProjects } from '@services/project.service';
import { getAllUsers } from '@services/user.service';

const TaskForm = ({ task, onSubmit, onCancel, isSubmitting = false, defaultProjectId = null }) => {
  const projects = getAllProjects();
  const users = getAllUsers();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: task || {
      title: '',
      description: '',
      status: TASK_STATUS.TODO,
      priority: PRIORITY.MEDIUM,
      projectId: defaultProjectId || '',
      assigneeId: '',
      dueDate: '',
      estimatedHours: 0,
    },
  });

  const handleFormSubmit = (data) => {
    console.log('Form submitted with data:', data);
    
    // Clean up the data
    const cleanData = {
      title: data.title,
      description: data.description || '',
      status: data.status,
      priority: data.priority,
      projectId: data.projectId,
      assigneeId: data.assigneeId || null,
      dueDate: data.dueDate || null,
      estimatedHours: parseFloat(data.estimatedHours) || 0,
      tags: [],
    };
    
    console.log('Submitting clean data:', cleanData);
    onSubmit(cleanData);
  };

  const statusOptions = Object.values(TASK_STATUS).map(status => ({
    value: status,
    label: TASK_STATUS_LABELS[status],
  }));

  const priorityOptions = Object.values(PRIORITY).map(priority => ({
    value: priority,
    label: PRIORITY_LABELS[priority],
  }));

  const projectOptions = projects.map(project => ({
    value: project.id,
    label: project.name,
  }));

  const assigneeOptions = [
    { value: '', label: 'Unassigned' },
    ...users.map(user => ({
      value: user.id,
      label: user.name,
    })),
  ];

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Task Title */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Task Title <span className="text-red-500">*</span>
        </label>
        <Input
          {...register('title', { required: 'Title is required' })}
          error={errors.title?.message}
          placeholder="Enter task title"
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description
        </label>
        <Textarea
          {...register('description')}
          error={errors.description?.message}
          placeholder="Enter task description (optional)"
          rows={4}
        />
      </div>

      {/* Project and Assignee */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Project <span className="text-red-500">*</span>
          </label>
          <Select
            {...register('projectId', { required: 'Project is required' })}
            error={errors.projectId?.message}
            options={projectOptions}
            placeholder="Select a project"
            disabled={defaultProjectId !== null}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Assignee
          </label>
          <Select
            {...register('assigneeId')}
            error={errors.assigneeId?.message}
            options={assigneeOptions}
          />
        </div>
      </div>

      {/* Status and Priority */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Status
          </label>
          <Select
            {...register('status')}
            error={errors.status?.message}
            options={statusOptions}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Priority
          </label>
          <Select
            {...register('priority')}
            error={errors.priority?.message}
            options={priorityOptions}
          />
        </div>
      </div>

      {/* Due Date and Estimated Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Due Date
          </label>
          <Input
            type="date"
            {...register('dueDate')}
            error={errors.dueDate?.message}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Estimated Hours
          </label>
          <Input
            type="number"
            step="0.5"
            min="0"
            {...register('estimatedHours')}
            error={errors.estimatedHours?.message}
            placeholder="0"
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={isSubmitting}
          disabled={isSubmitting}
        >
          {task ? 'Update Task' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;