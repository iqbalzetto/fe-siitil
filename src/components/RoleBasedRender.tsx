import React from 'react';
import { useAuth } from '../context/AuthContext';

interface RoleBasedRenderProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requiredPermissions?: string[];
  fallback?: React.ReactNode;
  requireAll?: boolean; // If true, user must have ALL specified roles/permissions
}

/**
 * Component for conditionally rendering content based on user roles and permissions
 */
export const RoleBasedRender: React.FC<RoleBasedRenderProps> = ({
  children,
  allowedRoles = [],
  requiredPermissions = [],
  fallback = null,
  requireAll = false,
}) => {
  const { user, hasRole, hasAnyRole, hasPermission } = useAuth();

  // If no user is authenticated, don't render
  if (!user) {
    return <>{fallback}</>;
  }

  // Check role requirements
  if (allowedRoles.length > 0) {
    let hasRequiredRole = false;
    
    if (requireAll) {
      // User must have ALL specified roles
      hasRequiredRole = allowedRoles.every(role => hasRole(role));
    } else {
      // User must have at least ONE of the specified roles
      hasRequiredRole = hasAnyRole(allowedRoles);
    }
    
    if (!hasRequiredRole) {
      return <>{fallback}</>;
    }
  }

  // Check permission requirements
  if (requiredPermissions.length > 0) {
    let hasRequiredPermissions = false;
    
    if (requireAll) {
      // User must have ALL specified permissions
      hasRequiredPermissions = requiredPermissions.every(permission => 
        hasPermission(permission as any)
      );
    } else {
      // User must have at least ONE of the specified permissions
      hasRequiredPermissions = requiredPermissions.some(permission => 
        hasPermission(permission as any)
      );
    }
    
    if (!hasRequiredPermissions) {
      return <>{fallback}</>;
    }
  }

  // All checks passed, render the content
  return <>{children}</>;
};

// Convenience components for common role checks
export const AdminOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender allowedRoles={['Administrator']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const ManagementOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender allowedRoles={['Administrator', 'Management']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const ManagerAndAbove: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender allowedRoles={['Administrator', 'Management', 'Product Manager']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const AuthenticatedOnly: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <>{fallback}</>;
  }
  
  return <>{children}</>;
};

// Permission-based convenience components
export const CanCreateChangeRequests: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender requiredPermissions={['canCreateChangeRequests']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const CanApproveChangeRequests: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender requiredPermissions={['canApproveChangeRequests']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const CanManageServices: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender requiredPermissions={['canManageServices']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const CanManageUsers: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender requiredPermissions={['canManageUsers']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const CanViewAdminPanel: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender requiredPermissions={['canViewAdminPanel']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export const CanExportData: React.FC<{ children: React.ReactNode; fallback?: React.ReactNode }> = ({ 
  children, 
  fallback = null 
}) => (
  <RoleBasedRender requiredPermissions={['canExportData']} fallback={fallback}>
    {children}
  </RoleBasedRender>
);

export default RoleBasedRender;