import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Textarea, Select, Button } from '@components/common';
import { projectSchema } from '@utils/validations';
import { PROJECT_STATUS, PROJECT_STATUS_LABELS, PRIORITY, PRIORITY_LABELS } from '@config/constants';
import { getAllUsers } from '@services/user.service';

const ProjectForm = ({ project, onSubmit, onCancel, isSubmitting = false }) => {
  const users = getAllUsers();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: project || {
      name: '',
      description: '',
      status: PROJECT_STATUS.ACTIVE,
      priority: PRIORITY.MEDIUM,
      startDate: new Date().toISOString().split('T')[0],
      endDate: '',
      teamMembers: [],
    },
  });

  const statusOptions = Object.values(PROJECT_STATUS).map(status => ({
    value: status,
    label: PROJECT_STATUS_LABELS[status],
  }));

  const priorityOptions = Object.values(PRIORITY).map(priority => ({
    value: priority,
    label: PRIORITY_LABELS[priority],
  }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Project Name */}
      <Input
        label="Project Name"
        {...register('name')}
        error={errors.name?.message}
        placeholder="Enter project name"
      />

      {/* Description */}
      <Textarea
        label="Description"
        {...register('description')}
        error={errors.description?.message}
        placeholder="Enter project description"
        rows={4}
      />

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

      {/* Start and End Date */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Start Date"
          type="date"
          {...register('startDate')}
          error={errors.startDate?.message}
        />

        <Input
          label="End Date"
          type="date"
          {...register('endDate')}
          error={errors.endDate?.message}
        />
      </div>

      {/* Team Members */}
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Team Members
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {users.map((user) => (
            <label
              key={user.id}
              className="flex items-center gap-2 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-300 dark:hover:border-primary-600 cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                value={user.id}
                {...register('teamMembers')}
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm text-gray-900 dark:text-white truncate">
                {user.name}
              </span>
            </label>
          ))}
        </div>
        {errors.teamMembers && (
          <p className="mt-1 text-sm text-red-600 dark:text-red-400">
            {errors.teamMembers.message}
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
          {project ? 'Update Project' : 'Create Project'}
        </Button>
      </div>
    </form>
  );
};

export default ProjectForm;