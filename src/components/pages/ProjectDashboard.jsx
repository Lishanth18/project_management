import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Globe, 
  Clock as TimelineIcon,
  Trello, 
  Calendar as CalendarIcon, 
  BarChart3,
  Users,
  Settings,
  Share2,
  MoreHorizontal
} from 'lucide-react';
import { projectDB } from '@services/indexedDB.service';
import { Button, Badge, Loading } from '@components/common';
import { PROJECT_STATUS_LABELS, PRIORITY_COLORS } from '@config/constants';
import { Summary, Timeline, ProjectKanban, Calendar, ProjectReports } from '@components/project-dashboard';
import toast from 'react-hot-toast';

const ProjectDashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('summary');

  useEffect(() => {
    console.log('🔄 ProjectDashboard mounted with ID:', id);
    loadProject();
  }, [id]);

  const loadProject = async () => {
    try {
      console.log('🔄 Loading project from IndexedDB:', id);
      setIsLoading(true);
      
      const projectData = await projectDB.get(id);
      console.log('📦 Project data loaded:', projectData);
      
      if (!projectData) {
        console.error('❌ Project not found in IndexedDB!');
        toast.error('Project not found');
        navigate('/projects');
        return;
      }
      
      console.log('✅ Project loaded successfully');
      setProject(projectData);
    } catch (error) {
      console.error('❌ Error loading project:', error);
      toast.error('Failed to load project');
      navigate('/projects');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'summary', label: 'Summary', icon: Globe },
    { id: 'timeline', label: 'Timeline', icon: TimelineIcon },
    { id: 'kanban', label: 'Kanban board', icon: Trello },
    { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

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
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading text="Loading project..." />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Project Not Found
          </h2>
          <Button onClick={() => navigate('/projects')}>
            Back to Projects
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-0 w-full min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Breadcrumb Navigation */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate('/projects')}
            className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
          >
            Spaces
          </button>
          <span className="text-gray-400">/</span>
          <span className="text-gray-900 dark:text-white font-medium">{project.name}</span>
        </div>
      </div>

      {/* Project Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-6">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {project.name}
              </h1>
              <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                <Users className="w-5 h-5 text-gray-500" />
              </button>
              <button className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                <MoreHorizontal className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <p className="text-gray-600 dark:text-gray-400 max-w-3xl">
              {project.description}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Share2 className="w-4 h-4" />}
            >
              Share
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Settings className="w-4 h-4" />}
              onClick={() => navigate(`/projects/${id}/detail`)}
            >
              Settings
            </Button>
          </div>
        </div>

        {/* Status and Priority Badges */}
        <div className="flex items-center gap-2">
          <Badge variant={getStatusColor(project.status)}>
            {PROJECT_STATUS_LABELS[project.status]}
          </Badge>
          <Badge className={PRIORITY_COLORS[project.priority]}>
            {project.priority}
          </Badge>
        </div>
      </div>

      {/* Tabs Navigation - Asana Style */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6">
        <nav className="flex space-x-1 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  console.log('Tab clicked:', tab.id);
                  setActiveTab(tab.id);
                }}
                className={`
                  flex items-center gap-2 px-4 py-3 text-sm font-medium
                  border-b-2 transition-all duration-200
                  whitespace-nowrap
                  ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/10'
                      : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="p-6 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-[1400px] mx-auto">
          {activeTab === 'summary' && <Summary project={project} onUpdate={loadProject} />}
          {activeTab === 'timeline' && <Timeline projectId={id} />}
          {activeTab === 'kanban' && <ProjectKanban projectId={id} />}
          {activeTab === 'calendar' && <Calendar project={project} />}
          {activeTab === 'reports' && <ProjectReports projectId={id} />}
        </div>
      </div>
    </div>
  );
};

export default ProjectDashboard;