import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Grid, List } from 'lucide-react';
import { useApp } from '@contexts/AppContext';
import { usePermissions } from '@hooks';
import { projectDB } from '@services/indexedDB.service';
import { deleteProject } from '@services/project.service';
import { generateId } from '@utils/helpers';
import { ProjectCard, ProjectFilters } from '@components/projects';
import { Button, Modal, ConfirmDialog, EmptyState, Loading } from '@components/common';
import ProjectForm from '@components/projects/ProjectForm';
import toast from 'react-hot-toast';
import { ROUTES } from '@config/constants';

const ProjectList = () => {
  const navigate = useNavigate();
  const { projects, refreshProjects, refreshTasks } = useApp();
  const permissions = usePermissions();
  const [viewMode, setViewMode] = useState('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState([]);
  const [priorityFilter, setPriorityFilter] = useState([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  // Filter projects based on role
  const getFilteredProjects = () => {
    // Viewer can see ALL projects (read-only)
    // Admin and Manager can see all projects
    // Member can see projects they're part of
    let filteredProjects = projects;

    if (permissions.isMember()) {
      // Members see only projects they're part of
      filteredProjects = projects.filter(p => 
        p.teamMembers?.includes(permissions.user?.id)
      );
    }
    // Viewers, Admins, and Managers see ALL projects

    // Apply search and filter
    return filteredProjects.filter((project) => {
      const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           project.description.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter.length === 0 || statusFilter.includes(project.status);
      const matchesPriority = priorityFilter.length === 0 || priorityFilter.includes(project.priority);

      return matchesSearch && matchesStatus && matchesPriority;
    });
  };

  const filteredProjects = getFilteredProjects();

  const handleCreateProject = async (data) => {
    try {
      setIsSubmitting(true);
      
      const { teamMembers, ...projectData } = data;
      
      const newProject = {
        id: generateId(),
        ...projectData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        completionPercentage: 0,
      };

      await projectDB.add(newProject);
      
      if (teamMembers && Array.isArray(teamMembers)) {
        const { projectMembersDB } = await import('@services/indexedDB.service');
        for (const userId of teamMembers) {
          try {
            await projectMembersDB.add(newProject.id, userId, 'member');
          } catch (error) {
            console.warn(`Could not add member ${userId}`);
          }
        }
      }
      
      await refreshProjects();
      setIsCreateModalOpen(false);
      toast.success('Project created successfully!');
      navigate(`/projects/${newProject.id}`);
    } catch (error) {
      console.error('Error creating project:', error);
      toast.error('Failed to create project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProject = async (data) => {
    try {
      setIsSubmitting(true);
      
      const { teamMembers, ...projectData } = data;
      
      const updatedProject = {
        ...selectedProject,
        ...projectData,
        updatedAt: new Date().toISOString(),
      };
      
      await projectDB.update(updatedProject);
      
      if (teamMembers && Array.isArray(teamMembers)) {
        const { projectMembersDB } = await import('@services/indexedDB.service');
        await projectMembersDB.clearProjectMembers(selectedProject.id);
        
        for (const userId of teamMembers) {
          try {
            await projectMembersDB.add(selectedProject.id, userId, 'member');
          } catch (error) {
            console.warn(`Could not add member ${userId}`);
          }
        }
      }
      
      await refreshProjects();
      setIsEditModalOpen(false);
      setSelectedProject(null);
      toast.success('Project updated successfully!');
    } catch (error) {
      console.error('Error updating project:', error);
      toast.error('Failed to update project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (project) => {
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteProject(projectToDelete.id);
      await refreshProjects();
      setIsDeleteDialogOpen(false);
      setProjectToDelete(null);
      toast.success('Project deleted successfully!');
    } catch (error) {
      console.error('Error deleting project:', error);
      toast.error('Failed to delete project');
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter([]);
    setPriorityFilter([]);
  };

  const handleTaskAdded = async () => {
    await refreshTasks();
    await refreshProjects();
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 ml-5">
            Projects
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {permissions.isViewer() 
              ? "Browse all projects (read-only access)" 
              : "Manage your projects and track progress"}
          </p>
        </div>

        {/* Only show New Project button if user can create projects (Not Viewer or Member) */}
        {permissions.canCreateProject() && (
          <Button
            variant="primary"
            leftIcon={<Plus className="w-5 h-5" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            New Project
          </Button>
        )}
      </div>

      {/* Filters */}
      <ProjectFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityChange={setPriorityFilter}
        onClearFilters={handleClearFilters}
      />

      {/* View Toggle */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Showing {filteredProjects.length} of {projects.length} projects
        </p>

        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === 'grid' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="w-4 h-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Projects Grid/List */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          title="No projects found"
          description={
            searchTerm || statusFilter.length > 0 || priorityFilter.length > 0
              ? 'Try adjusting your filters'
              : permissions.isViewer()
                ? 'No projects available to view'
                : 'Get started by creating your first project'
          }
          actionLabel={permissions.canCreateProject() ? "Create Project" : undefined}
          onAction={permissions.canCreateProject() ? () => setIsCreateModalOpen(true) : undefined}
        />
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
              onTaskAdded={handleTaskAdded} 
            />
          ))}
        </div>
      )}

      {/* Create Project Modal - Only if permitted */}
      {permissions.canCreateProject() && (
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Project"
          size="lg"
        >
          <ProjectForm
            onSubmit={handleCreateProject}
            onCancel={() => setIsCreateModalOpen(false)}
            isSubmitting={isSubmitting}
          />
        </Modal>
      )}

      {/* Edit Project Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedProject(null);
        }}
        title="Edit Project"
        size="lg"
      >
        <ProjectForm
          project={selectedProject}
          onSubmit={handleUpdateProject}
          onCancel={() => {
            setIsEditModalOpen(false);
            setSelectedProject(null);
          }}
          isSubmitting={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setProjectToDelete(null);
        }}
        onConfirm={handleDeleteConfirm}
        title="Delete Project"
        message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
};

export default ProjectList;