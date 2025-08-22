import React from 'react';
import { X, User, Mail, Shield, Calendar, Clock, UserCheck, UserX } from 'lucide-react';
import { AuthUser } from '../types';

interface UserDetailsModalProps {
  user: AuthUser;
  onClose: () => void;
}

const UserDetailsModal: React.FC<UserDetailsModalProps> = ({ user, onClose }) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'Administrator':
        return 'bg-red-100 text-red-800';
      case 'Management':
        return 'bg-purple-100 text-purple-800';
      case 'Product Manager':
        return 'bg-blue-100 text-blue-800';
      case 'Requestor':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getRolePermissions = (role: string) => {
    switch (role) {
      case 'Administrator':
        return [
          'Full system access',
          'User management',
          'Service management',
          'Change request approval',
          'Data export',
          'Admin panel access',
          'Audit log access',
        ];
      case 'Management':
        return [
          'Change request approval',
          'Service management',
          'Data export',
          'Notification management',
          'Change request creation',
        ];
      case 'Product Manager':
        return [
          'Service management',
          'Change request creation',
          'Data export',
          'Notification management',
        ];
      case 'Requestor':
        return [
          'Change request creation',
          'View own change requests',
          'View service catalog',
        ];
      default:
        return [];
    }
  };

  const getAccountAge = () => {
    if (!user.created_at) return 'Unknown';
    
    const createdDate = new Date(user.created_at);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} days`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(diffDays / 365);
      const remainingMonths = Math.floor((diffDays % 365) / 30);
      return `${years} year${years > 1 ? 's' : ''}${remainingMonths > 0 ? ` ${remainingMonths} month${remainingMonths > 1 ? 's' : ''}` : ''}`;
    }
  };

  const getLastLoginStatus = () => {
    if (!user.last_login) return { text: 'Never logged in', color: 'text-gray-500' };
    
    const lastLogin = new Date(user.last_login);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastLogin.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) {
      return { text: 'Active today', color: 'text-green-600' };
    } else if (diffDays <= 7) {
      return { text: 'Active this week', color: 'text-green-600' };
    } else if (diffDays <= 30) {
      return { text: 'Active this month', color: 'text-yellow-600' };
    } else {
      return { text: 'Inactive', color: 'text-red-600' };
    }
  };

  const lastLoginStatus = getLastLoginStatus();
  const permissions = getRolePermissions(user.role);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="bg-golden-yellow p-2 rounded-lg">
              <User className="h-5 w-5 text-black" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">User Details</h2>
              <p className="text-sm text-gray-600">View user information and permissions</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* User Profile */}
          <div className="flex items-center space-x-6">
            <div className="h-20 w-20 rounded-full bg-golden-yellow flex items-center justify-center">
              <span className="text-2xl font-bold text-black">
                {user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-gray-900">{user.full_name}</h3>
              <p className="text-lg text-gray-600">@{user.username}</p>
              <div className="flex items-center space-x-4 mt-2">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRoleBadgeColor(user.role)}`}>
                  <Shield className="h-4 w-4 mr-1" />
                  {user.role}
                </span>
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  user.is_active 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {user.is_active ? (
                    <>
                      <UserCheck className="h-4 w-4 mr-1" />
                      Active
                    </>
                  ) : (
                    <>
                      <UserX className="h-4 w-4 mr-1" />
                      Inactive
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Contact Information</h4>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                  </div>
                </div>

                {user.position && (
                  <div className="flex items-center space-x-3">
                    <User className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Position</p>
                      <p className="text-sm text-gray-600">{user.position}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900">Account Information</h4>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Account Created</p>
                    <p className="text-sm text-gray-600">{formatDate(user.created_at)}</p>
                    <p className="text-xs text-gray-500">Account age: {getAccountAge()}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Last Login</p>
                    <p className="text-sm text-gray-600">{formatDate(user.last_login)}</p>
                    <p className={`text-xs font-medium ${lastLoginStatus.color}`}>
                      {lastLoginStatus.text}
                    </p>
                  </div>
                </div>

                {user.updated_at && (
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Last Updated</p>
                      <p className="text-sm text-gray-600">{formatDate(user.updated_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Permissions */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900">Role Permissions</h4>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {permissions.map((permission, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">{permission}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Account Status */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900">Account Status</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${user.is_active ? 'bg-green-500' : 'bg-red-500'}`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Status</p>
                    <p className={`text-sm ${user.is_active ? 'text-green-600' : 'text-red-600'}`}>
                      {user.is_active ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${lastLoginStatus.color.includes('green') ? 'bg-green-500' : lastLoginStatus.color.includes('yellow') ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Activity</p>
                    <p className={`text-sm ${lastLoginStatus.color}`}>
                      {lastLoginStatus.text}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Role Level</p>
                    <p className="text-sm text-blue-600">
                      {user.role === 'Administrator' ? 'High' : 
                       user.role === 'Management' ? 'High' :
                       user.role === 'Product Manager' ? 'Medium' : 'Standard'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Security Information */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900">Security Information</h4>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium text-blue-900">User ID</p>
                  <p className="text-blue-800 font-mono">{user.id}</p>
                </div>
                <div>
                  <p className="font-medium text-blue-900">Username</p>
                  <p className="text-blue-800 font-mono">@{user.username}</p>
                </div>
                <div>
                  <p className="font-medium text-blue-900">Account Type</p>
                  <p className="text-blue-800">{user.role}</p>
                </div>
                <div>
                  <p className="font-medium text-blue-900">Access Level</p>
                  <p className="text-blue-800">
                    {user.role === 'Administrator' ? 'Full Access' : 
                     user.role === 'Management' ? 'Management Access' :
                     user.role === 'Product Manager' ? 'Manager Access' : 'Standard Access'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="golden-button-primary"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsModal;