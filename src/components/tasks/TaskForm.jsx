import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Textarea, Select, Button } from '@components/common';
import { taskSchema } from '@utils/validations';
import { 
  TASK_STATUS, 
  TASK_STATUS_LABELS, 
  PRIORITY, 
  PRIORITY_LABELS 
} from '@config/constants';
import { getAllProjects } from '@services/project.service';
import { getAllUsers } from '@services/user.service';

const TaskForm = ({ task, onSubmit, onCancel, isSubmitting = false }) => {
  const projects = getAllProjects();
  const users = getAllUsers();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: task || {
      title: '',
      description: '',
      status: TASK_STATUS.TODO,
      priority: PRIORITY.MEDIUM,
      projectId: '',
      assigneeId: '',
      dueDate: '',
      estimatedHours: '',
      tags: [],
    },
  });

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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Task Title */}
      <Input
        label="Task Title"
        {...register('title')}
        error={errors.title?.message}
        placeholder="Enter task title"
      />

      {/* Description */}
      <Textarea
        label="Description"
        {...register('description')}
        error={errors.description?.message}
        placeholder="Enter task description (optional)"
        rows={4}
      />

      {/* Project and Assignee */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Project"
          {...register('projectId')}
          error={errors.projectId?.message}
          options={projectOptions}
          placeholder="Select a project"
        />

        <Select
          label="Assignee"
          {...register('assigneeId')}
          error={errors.assigneeId?.message}
          options={assigneeOptions}
        />
      </div>

      {/* Status and Priority */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Status"
          {...register('status')}
          error={errors.status?.message}
          options={statusOptions}
        />

        <Select
          label="Priority"
          {...register('priority')}
          error={errors.priority?.message}
          options={priorityOptions}
        />
      </div>

      {/* Due Date and Estimated Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Due Date"
          type="date"
          {...register('dueDate')}
          error={errors.dueDate?.message}
        />

        <Input
          label="Estimated Hours"
          type="number"
          step="0.5"
          min="0"
          {...register('estimatedHours', { valueAsNumber: true })}
          error={errors.estimatedHours?.message}
          placeholder="0"
        />
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tags
        </label>
        <Input
          {...register('tags')}
          placeholder="Enter tags separated by commas (e.g., frontend, bug, urgent)"
          helperText="Separate multiple tags with commas"
          containerClassName="mb-0"
        />
        {errors.tags && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.tags.message}
          </p>
        )}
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