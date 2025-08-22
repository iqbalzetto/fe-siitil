import React from 'react';
import { useAuth } from '../context/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { SessionManager } from '../services/sessionManager';

interface AuthIntegrationDemoProps {
  className?: string;
}

/**
 * Component to demonstrate the completed authentication integration
 * Shows authentication state, permissions, and session management
 * This is for demonstration purposes - remove in production
 */
export const AuthIntegrationDemo: React.FC<AuthIntegrationDemoProps> = ({ className = '' }) => {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    permissions, 
    logout 
  } = useAuth();
  
  const {
    isRequestor,
    isProductManager,
    isManagement,
    isAdmin,
    canManageServices,
    canApproveChangeRequests,
    canManageUsers
  } = usePermissions();

  const sessionInfo = SessionManager.getSessionInfo();

  if (isLoading) {
    return (
      <div className={`p-4 bg-blue-50 border border-blue-200 rounded-lg ${className}`}>
        <div className="flex items-center">
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading authentication state...
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className={`p-4 bg-gray-50 border border-gray-200 rounded-lg ${className}`}>
        <h3 className="text-sm font-medium text-gray-800 mb-2">Authentication Status</h3>
        <p className="text-sm text-gray-600">Not authenticated - please log in</p>
      </div>
    );
  }

  return (
    <div className={`p-4 bg-green-50 border border-green-200 rounded-lg ${className}`}>
      <h3 className="text-lg font-semibold text-green-800 mb-4">Authentication Integration Demo</h3>
      
      {/* User Information */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-green-700 mb-2">User Information</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="font-medium">Username:</span> {user.username}
          </div>
          <div>
            <span className="font-medium">Full Name:</span> {user.full_name}
          </div>
          <div>
            <span className="font-medium">Email:</span> {user.email}
          </div>
          <div>
            <span className="font-medium">Role:</span> {user.role}
          </div>
          <div>
            <span className="font-medium">Status:</span> 
            <span className={`ml-1 px-2 py-1 rounded text-xs ${
              user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {user.is_active ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </div>

      {/* Role Checks */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-green-700 mb-2">Role Checks</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${isRequestor ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Requestor
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${isProductManager ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Product Manager
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${isManagement ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Management
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${isAdmin ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Administrator
          </div>
        </div>
      </div>

      {/* Permissions */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-green-700 mb-2">Permissions</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${permissions.canCreateChangeRequests ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Create Change Requests
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${canApproveChangeRequests ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Approve Change Requests
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${canManageServices ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Manage Services
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${canManageUsers ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Manage Users
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${permissions.canDeleteChangeRequests ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            Delete Change Requests
          </div>
          <div className="flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${permissions.canViewAdminPanel ? 'bg-green-500' : 'bg-gray-300'}`}></span>
            View Admin Panel
          </div>
        </div>
      </div>

      {/* Session Information */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-green-700 mb-2">Session Information</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="font-medium">Status:</span> 
            <span className={`ml-1 px-2 py-1 rounded text-xs ${
              sessionInfo.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {sessionInfo.isActive ? 'Active' : 'Expired'}
            </span>
          </div>
          <div>
            <span className="font-medium">Expires At:</span> {sessionInfo.expiresAt?.toLocaleString() || 'Unknown'}
          </div>
          <div>
            <span className="font-medium">Time Left:</span> {SessionManager.formatTimeUntilExpiry(sessionInfo.timeUntilExpiry)}
          </div>
          <div>
            <span className="font-medium">Will Expire Soon:</span> 
            <span className={`ml-1 px-2 py-1 rounded text-xs ${
              sessionInfo.willExpireSoon ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
            }`}>
              {sessionInfo.willExpireSoon ? 'Yes' : 'No'}
            </span>
          </div>
        </div>
      </div>

      {/* Context API Methods */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-green-700 mb-2">Available Context Methods</h4>
        <div className="text-sm text-gray-600">
          <ul className="list-disc list-inside space-y-1">
            <li>login(credentials) - Login user</li>
            <li>logout() - Logout user</li>
            <li>refreshToken() - Refresh authentication token</li>
            <li>hasRole(role) - Check user role</li>
            <li>hasPermission(permission) - Check specific permission</li>
            <li>canAccess(requiredRoles) - Check access to resources</li>
          </ul>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-2">
        <button
          onClick={() => SessionManager.extendSession()}
          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Extend Session
        </button>
        <button
          onClick={() => logout()}
          className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Logout
        </button>
      </div>
    </div>
  );
};
