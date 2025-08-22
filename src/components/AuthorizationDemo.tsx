import React from 'react';
import { useAuth } from '../context/AuthContext';
import { RoleBasedRender, AdminOnly, ManagementOnly, ManagerAndAbove, CanManageServices, CanManageUsers } from './RoleBasedRender';
import { useRouteAccess } from '../hooks/useNavigationGuard';

/**
 * Demo component showing different authorization patterns
 * This can be used for testing and demonstration purposes
 */
const AuthorizationDemo: React.FC = () => {
  const { user, permissions } = useAuth();
  const { canAccessRoute, getAccessibleRoutes, getRestrictedRoutes } = useRouteAccess();

  const accessibleRoutes = getAccessibleRoutes();
  const restrictedRoutes = getRestrictedRoutes();

  return (
    <div className="p-6 space-y-8">
      <div className="golden-card p-6">
        <h1 className="text-2xl font-bold text-golden-gray-dark mb-4">Authorization Demo</h1>
        <p className="text-golden-gray mb-6">
          This page demonstrates different authorization patterns and shows what content is visible based on your role and permissions.
        </p>

        {/* User Information */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-blue-900 mb-2">Current User Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-blue-800">Username:</span> {user?.username || 'N/A'}
            </div>
            <div>
              <span className="font-medium text-blue-800">Role:</span>{' '}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {user?.role || 'N/A'}
              </span>
            </div>
            <div>
              <span className="font-medium text-blue-800">Email:</span> {user?.email || 'N/A'}
            </div>
            <div>
              <span className="font-medium text-blue-800">Status:</span>{' '}
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                user?.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {user?.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        {/* Permissions Display */}
        <div className="bg-green-50 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-green-900 mb-2">Your Permissions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
            {Object.entries(permissions).map(([permission, hasPermission]) => (
              <div key={permission} className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${hasPermission ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={hasPermission ? 'text-green-800' : 'text-red-800'}>
                  {permission.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Role-Based Content Examples */}
      <div className="golden-card p-6">
        <h2 className="text-xl font-bold text-golden-gray-dark mb-4">Role-Based Content</h2>
        <div className="space-y-4">
          
          {/* Content for all authenticated users */}
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">✅ Content for All Authenticated Users</h3>
            <p className="text-gray-600 text-sm">This content is visible to all logged-in users regardless of their role.</p>
          </div>

          {/* Admin Only Content */}
          <AdminOnly fallback={
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">❌ Administrator Only Content</h3>
              <p className="text-red-700 text-sm">This content is only visible to Administrators. You don't have access.</p>
            </div>
          }>
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ Administrator Only Content</h3>
              <p className="text-green-700 text-sm">This content is only visible to Administrators. You have access!</p>
            </div>
          </AdminOnly>

          {/* Management Only Content */}
          <ManagementOnly fallback={
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">❌ Management Level Content</h3>
              <p className="text-red-700 text-sm">This content is only visible to Administrators and Management. You don't have access.</p>
            </div>
          }>
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ Management Level Content</h3>
              <p className="text-green-700 text-sm">This content is visible to Administrators and Management. You have access!</p>
            </div>
          </ManagementOnly>

          {/* Manager and Above Content */}
          <ManagerAndAbove fallback={
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">❌ Manager and Above Content</h3>
              <p className="text-red-700 text-sm">This content is visible to Product Managers and above. You don't have access.</p>
            </div>
          }>
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ Manager and Above Content</h3>
              <p className="text-green-700 text-sm">This content is visible to Product Managers and above. You have access!</p>
            </div>
          </ManagerAndAbove>

          {/* Permission-Based Content */}
          <CanManageServices fallback={
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">❌ Service Management Content</h3>
              <p className="text-red-700 text-sm">This content requires service management permissions. You don't have access.</p>
            </div>
          }>
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ Service Management Content</h3>
              <p className="text-green-700 text-sm">This content requires service management permissions. You have access!</p>
            </div>
          </CanManageServices>

          <CanManageUsers fallback={
            <div className="border border-red-200 bg-red-50 rounded-lg p-4">
              <h3 className="font-semibold text-red-900 mb-2">❌ User Management Content</h3>
              <p className="text-red-700 text-sm">This content requires user management permissions. You don't have access.</p>
            </div>
          }>
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ User Management Content</h3>
              <p className="text-green-700 text-sm">This content requires user management permissions. You have access!</p>
            </div>
          </CanManageUsers>

          {/* Custom Role-Based Render */}
          <RoleBasedRender 
            allowedRoles={['Administrator', 'Management']} 
            fallback={
              <div className="border border-red-200 bg-red-50 rounded-lg p-4">
                <h3 className="font-semibold text-red-900 mb-2">❌ Custom Role Check</h3>
                <p className="text-red-700 text-sm">This content uses custom role checking for Admin or Management only.</p>
              </div>
            }
          >
            <div className="border border-green-200 bg-green-50 rounded-lg p-4">
              <h3 className="font-semibold text-green-900 mb-2">✅ Custom Role Check</h3>
              <p className="text-green-700 text-sm">This content uses custom role checking for Admin or Management only. You have access!</p>
            </div>
          </RoleBasedRender>
        </div>
      </div>

      {/* Route Access Information */}
      <div className="golden-card p-6">
        <h2 className="text-xl font-bold text-golden-gray-dark mb-4">Route Access Information</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Accessible Routes */}
          <div>
            <h3 className="text-lg font-semibold text-green-900 mb-3">✅ Routes You Can Access</h3>
            <div className="space-y-2">
              {accessibleRoutes.map((route) => (
                <div key={route} className="flex items-center space-x-2 text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <code className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">{route}</code>
                </div>
              ))}
            </div>
          </div>

          {/* Restricted Routes */}
          <div>
            <h3 className="text-lg font-semibold text-red-900 mb-3">❌ Routes You Cannot Access</h3>
            <div className="space-y-2">
              {restrictedRoutes.length > 0 ? (
                restrictedRoutes.map((route) => (
                  <div key={route} className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <code className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">{route}</code>
                  </div>
                ))
              ) : (
                <p className="text-gray-600 text-sm italic">You have access to all routes!</p>
              )}
            </div>
          </div>
        </div>

        {/* Route Access Testing */}
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Route Access Testing</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {['/admin', '/users', '/master-data', '/reports', '/add-service'].map((route) => (
              <div key={route} className="flex items-center justify-between p-3 border rounded-lg">
                <code className="text-sm">{route}</code>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  canAccessRoute(route) 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {canAccessRoute(route) ? 'Allow' : 'Deny'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorizationDemo;