import React from 'react';
import ProtectedRoute from '../components/ProtectedRoute';

interface WithRoleProtectionOptions {
  requiredRoles?: string[];
  requiredPermissions?: string[];
  fallbackPath?: string;
  showAccessDenied?: boolean;
}

/**
 * Higher-order component that wraps a component with role-based protection
 * Usage: const ProtectedComponent = withRoleProtection(MyComponent, { requiredRoles: ['Administrator'] });
 */
export function withRoleProtection<P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithRoleProtectionOptions = {}
) {
  const {
    requiredRoles = [],
    requiredPermissions = [],
    fallbackPath = '/login',
    showAccessDenied = true,
  } = options;

  const WithRoleProtectionComponent: React.FC<P> = (props) => {
    return (
      <ProtectedRoute
        requiredRoles={requiredRoles}
        requiredPermissions={requiredPermissions}
        fallbackPath={fallbackPath}
        showAccessDenied={showAccessDenied}
      >
        <WrappedComponent {...props} />
      </ProtectedRoute>
    );
  };

  // Set display name for debugging
  WithRoleProtectionComponent.displayName = `withRoleProtection(${WrappedComponent.displayName || WrappedComponent.name})`;

  return WithRoleProtectionComponent;
}

// Convenience HOCs for common role combinations
export const withAdminProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredRoles: ['Administrator'] });

export const withManagementProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredRoles: ['Administrator', 'Management'] });

export const withManagerAndAboveProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredRoles: ['Administrator', 'Management', 'Product Manager'] });

// Permission-based HOCs
export const withServiceManagementProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredPermissions: ['canManageServices'] });

export const withUserManagementProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredPermissions: ['canManageUsers'] });

export const withChangeRequestApprovalProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredPermissions: ['canApproveChangeRequests'] });

export const withDataExportProtection = <P extends object>(Component: React.ComponentType<P>) =>
  withRoleProtection(Component, { requiredPermissions: ['canExportData'] });

export default withRoleProtection;