import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';

// Hook for checking permissions
export const usePermissions = () => {
  const { permissions, hasPermission, hasRole, hasAnyRole, canAccess } = useAuth();

  return useMemo(() => ({
    // Direct permission checks
    canCreateChangeRequests: hasPermission('canCreateChangeRequests'),
    canApproveChangeRequests: hasPermission('canApproveChangeRequests'),
    canManageServices: hasPermission('canManageServices'),
    canManageUsers: hasPermission('canManageUsers'),
    canDeleteChangeRequests: hasPermission('canDeleteChangeRequests'),
    canViewAdminPanel: hasPermission('canViewAdminPanel'),
    canExportData: hasPermission('canExportData'),
    canManageNotifications: hasPermission('canManageNotifications'),

    // Role checks
    isAdmin: hasRole('Administrator'),
    isManagement: hasRole('Management'),
    isProductManager: hasRole('Product Manager'),
    isRequestor: hasRole('Requestor'),

    // Combined role checks
    isAdminOrManagement: hasAnyRole(['Administrator', 'Management']),
    isManagerOrAbove: hasAnyRole(['Administrator', 'Management', 'Product Manager']),

    // Access control helpers
    canAccessAdminFeatures: canAccess(['Administrator']),
    canAccessManagementFeatures: canAccess(['Administrator', 'Management']),
    canAccessManagerFeatures: canAccess(['Administrator', 'Management', 'Product Manager']),

    // Raw permission object and helper functions
    permissions,
    hasPermission,
    hasRole,
    hasAnyRole,
    canAccess,
  }), [permissions, hasPermission, hasRole, hasAnyRole, canAccess]);
};

// Hook for conditional rendering based on roles
export const useRoleBasedRendering = () => {
  const { user, isAuthenticated } = useAuth();
  const permissions = usePermissions();

  return useMemo(() => ({
    // Render helpers
    renderForRole: (allowedRoles: string[], content: React.ReactNode) => {
      if (!isAuthenticated || !user) return null;
      return allowedRoles.includes(user.role) ? content : null;
    },

    renderForPermission: (permission: keyof typeof permissions, content: React.ReactNode) => {
      return permissions[permission] ? content : null;
    },

    renderForAdmin: (content: React.ReactNode) => {
      return permissions.isAdmin ? content : null;
    },

    renderForManagement: (content: React.ReactNode) => {
      return permissions.isAdminOrManagement ? content : null;
    },

    renderForManager: (content: React.ReactNode) => {
      return permissions.isManagerOrAbove ? content : null;
    },

    // Show/hide based on authentication
    renderWhenAuthenticated: (content: React.ReactNode) => {
      return isAuthenticated ? content : null;
    },

    renderWhenNotAuthenticated: (content: React.ReactNode) => {
      return !isAuthenticated ? content : null;
    },
  }), [isAuthenticated, user, permissions]);
};

// Hook for navigation permissions
export const useNavigationPermissions = () => {
  const permissions = usePermissions();
  const { user } = useAuth();

  return useMemo(() => ({
    // Main navigation items
    showServiceCatalog: true, // Always visible for authenticated users
    showChangeRequests: true, // Always visible for authenticated users
    showUserManagement: permissions.canManageUsers,
    showAdminPanel: permissions.canViewAdminPanel,
    showReports: permissions.canExportData,

    // Service-related permissions
    showAddService: permissions.canManageServices,
    showEditService: permissions.canManageServices,
    showDeleteService: permissions.canManageServices,

    // Change request permissions
    showCreateChangeRequest: permissions.canCreateChangeRequests,
    showApproveChangeRequest: permissions.canApproveChangeRequests,
    showDeleteChangeRequest: permissions.canDeleteChangeRequests,

    // User management permissions
    showCreateUser: permissions.canManageUsers,
    showEditUser: permissions.canManageUsers,
    showDeactivateUser: permissions.canManageUsers,

    // Export permissions
    showExportUsers: permissions.canExportData,
    showExportServices: permissions.canExportData,
    showExportChangeRequests: permissions.canExportData,

    // Notification permissions
    showCreateNotification: permissions.canManageNotifications,
    showDeleteNotification: permissions.canManageNotifications,

    // User info
    userDisplayName: user?.full_name || user?.username || 'User',
    userRole: user?.role || 'Guest',
    userEmail: user?.email || '',
  }), [permissions, user]);
};
