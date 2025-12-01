import { useState, useEffect } from 'react';
import { Mail, Briefcase } from 'lucide-react';
import { getAllUsers } from '@services/user.service';
import { getTasksByAssignee } from '@services/task.service';
import { Card, Avatar, Badge, Input, Loading } from '@components/common';
import { Search } from 'lucide-react';

const Team = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = () => {
    const allUsers = getAllUsers();
    setUsers(allUsers);
    setTimeout(() => setIsLoading(false), 500);
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadgeColor = (role) => {
    const colors = {
      admin: 'danger',
      manager: 'warning',
      member: 'primary',
      viewer: 'secondary',
    };
    return colors[role] || 'secondary';
  };

  const getUserTaskCount = (userId) => {
    const tasks = getTasksByAssignee(userId);
    return tasks.length;
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2 ml-5">
          Team Members
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          View and manage your team members
        </p>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <Input
          placeholder="Search team members..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          leftIcon={<Search className="w-4 h-4" />}
          containerClassName="mb-0"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {users.length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Total Members
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {users.filter(u => u.role === 'admin').length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Admins
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {users.filter(u => u.role === 'manager').length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Managers
            </p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 dark:text-white">
              {users.filter(u => u.role === 'member').length}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Members
            </p>
          </div>
        </Card>
      </div>

      {/* Team Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <Card key={user.id} hoverable>
            <div className="flex items-start gap-4">
              <Avatar name={user.name} size="lg" showStatus status="online" />
              
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                  {user.name}
                </h3>
                
                <div className="flex items-center gap-2 mt-1 mb-3">
                  <Badge variant={getRoleBadgeColor(user.role)} size="sm">
                    {user.role}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <Briefcase className="w-4 h-4" />
                    <span>{getUserTaskCount(user.id)} active tasks</span>
                  </div>
                </div>

                {user.bio && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
                    {user.bio}
                  </p>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No team members found
          </p>
        </div>
      )}
    </div>
  );
};

export default Team;