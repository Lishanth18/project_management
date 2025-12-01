import { useState, useRef } from 'react';
import { Camera, Mail, Briefcase, Calendar, MapPin, Phone } from 'lucide-react';
import { useAuth } from '@contexts/AuthContext';
import { useApp } from '@contexts/AppContext';
import { getTasksByAssignee } from '@services/task.service';
import { Card, Avatar, Badge, Button, Input, Textarea } from '@components/common';
import { TASK_STATUS } from '@config/constants';
import { formatDate } from '@utils/date';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user } = useAuth();
  const { tasks } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState(user?.avatar || null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef(null);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
    location: user?.location || '',
  });

  const userTasks = user ? getTasksByAssignee(user.id) : [];
  const activeTasks = userTasks.filter(t => t.status !== TASK_STATUS.DONE);
  const completedTasks = userTasks.filter(t => t.status === TASK_STATUS.DONE);

  const handleSave = () => {
    console.log('Saving profile:', formData);
    setIsEditing(false);
    toast.success('Profile updated successfully!');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    try {
      setIsUploadingImage(true);

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64Image = event.target.result;
        setProfileImage(base64Image);
        
        // Save to localStorage
        const currentUser = JSON.parse(localStorage.getItem('taskflow_current_user') || '{}');
        currentUser.avatar = base64Image;
        localStorage.setItem('taskflow_current_user', JSON.stringify(currentUser));
        
        // ✅ Dispatch custom event to notify other components
        window.dispatchEvent(new Event('profileImageUpdated'));
        
        toast.success('Profile picture updated!');
        setIsUploadingImage(false);
      };

      reader.onerror = () => {
        toast.error('Failed to read image');
        setIsUploadingImage(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
      setIsUploadingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    
    // Remove from localStorage
    const currentUser = JSON.parse(localStorage.getItem('taskflow_current_user') || '{}');
    currentUser.avatar = null;
    localStorage.setItem('taskflow_current_user', JSON.stringify(currentUser));
    
    // ✅ Dispatch custom event to notify other components
    window.dispatchEvent(new Event('profileImageUpdated'));
    
    toast.success('Profile picture removed');
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-500">Please log in to view your profile</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Profile
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Card */}
        <div className="lg:col-span-1">
          <Card>
            <div className="text-center">
              {/* Avatar with Upload */}
              <div className="relative inline-block mb-4">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={user.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-gray-200 dark:border-gray-700"
                  />
                ) : (
                  <Avatar name={user.name} size="2xl" />
                )}
                
                {/* Upload Button */}
                <button
                  onClick={handleImageClick}
                  disabled={isUploadingImage}
                  className="absolute bottom-0 right-0 p-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Change profile picture"
                >
                  {isUploadingImage ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              {profileImage && (
                <button
                  onClick={handleRemoveImage}
                  className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 mb-4 block"
                >
                  Remove photo
                </button>
              )}

              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {user.name}
              </h2>
              <Badge variant="primary" className="mb-4">
                {user.role}
              </Badge>

              <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {activeTasks.length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Active Tasks
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {completedTasks.length}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Completed
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Calendar className="w-4 h-4" />
                  <span>Member since {formatDate(user.createdAt || new Date())}</span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column - Profile Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Personal Information
              </h3>
              {!isEditing ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  Edit Profile
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setIsEditing(false);
                      setFormData({
                        name: user.name,
                        email: user.email,
                        bio: user.bio || '',
                        phone: user.phone || '',
                        location: user.location || '',
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleSave}
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Full Name
                </label>
                {isEditing ? (
                  <Input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    containerClassName="mb-0"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">{user.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email Address
                </label>
                <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <span>{user.email}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone Number
                </label>
                {isEditing ? (
                  <Input
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    leftIcon={<Phone className="w-4 h-4" />}
                    containerClassName="mb-0"
                  />
                ) : (
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <span>{formData.phone || 'Not provided'}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Location
                </label>
                {isEditing ? (
                  <Input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="City, Country"
                    leftIcon={<MapPin className="w-4 h-4" />}
                    containerClassName="mb-0"
                  />
                ) : (
                  <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                    <MapPin className="w-4 h-4 text-gray-500" />
                    <span>{formData.location || 'Not provided'}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Role
                </label>
                <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <Briefcase className="w-4 h-4 text-gray-500" />
                  <span className="capitalize">{user.role}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Bio
                </label>
                {isEditing ? (
                  <Textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    containerClassName="mb-0"
                  />
                ) : (
                  <p className="text-gray-900 dark:text-white">
                    {user.bio || formData.bio || 'No bio provided'}
                  </p>
                )}
              </div>
            </div>
          </Card>

          {/* Activity Summary */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Activity Summary
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Total Tasks Assigned
                </span>
                <span className="text-lg font-semibold text-gray-900 dark:text-white">
                  {userTasks.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Tasks In Progress
                </span>
                <span className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                  {userTasks.filter(t => t.status === TASK_STATUS.IN_PROGRESS).length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Completed Tasks
                </span>
                <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                  {completedTasks.length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Completion Rate
                </span>
                <span className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                  {userTasks.length > 0 
                    ? Math.round((completedTasks.length / userTasks.length) * 100)
                    : 0}%
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;