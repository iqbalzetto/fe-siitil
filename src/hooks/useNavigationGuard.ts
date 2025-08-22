import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface NavigationGuardOptions {
  requiredRoles?: string[];
  requiredPermissions?: string[];
  redirectTo?: string;
  onAccessDenied?: (reason: string) => void;
}

/**
 * Hook for implementing navigation guards based on user roles and permissions
 */
export const useNavigationGuard = (options: NavigationGuardOptions = {}) => {
  const {
    requiredRoles = [],
    requiredPermissions = [],
    redirectTo = '/',
    onAccessDenied,
  } = options;

  const { isAuthenticated, user, hasAnyRole, hasPermission } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Skip guard if not authenticated (handled by ProtectedRoute)
    if (!isAuthenticated || !user) {
      return;
    }

    // Check role requirements
    if (requiredRoles.length > 0) {
      const hasRequiredRole = hasAnyRole(requiredRoles);
      
      if (!hasRequiredRole) {
        const reason = `Access denied: Required roles [${requiredRoles.join(', ')}], but user has role [${user.role}]`;
        console.warn(reason);
        
        if (onAccessDenied) {
          onAccessDenied(reason);
        }
        
        navigate(redirectTo, { replace: true });
        return;
      }
    }

    // Check permission requirements
    if (requiredPermissions.length > 0) {
      const hasAllPermissions = requiredPermissions.every(permission => 
        hasPermission(permission as any)
      );
      
      if (!hasAllPermissions) {
        const missingPermissions = requiredPermissions.filter(permission => 
          !hasPermission(permission as any)
        );
        const reason = `Access denied: Missing permissions [${missingPermissions.join(', ')}]`;
        console.warn(reason);
        
        if (onAccessDenied) {
          onAccessDenied(reason);
        }
        
        navigate(redirectTo, { replace: true });
        return;
      }
    }
  }, [
    isAuthenticated,
    user,
    location.pathname,
    requiredRoles,
    requiredPermissions,
    redirectTo,
    onAccessDenied,
    hasAnyRole,
    hasPermission,
    navigate,
  ]);

  return {
    isAuthorized: isAuthenticated && user !== null,
    userRole: user?.role,
    hasRequiredAccess: () => {
      if (requiredRoles.length > 0 && !hasAnyRole(requiredRoles)) {
        return false;
      }
      if (requiredPermissions.length > 0) {
        return requiredPermissions.every(permission => hasPermission(permission as any));
      }
      return true;
    },
  };
};

/**
 * Hook for checking if user can access specific routes
 */
export const useRouteAccess = () => {
  const { user, hasAnyRole, hasPermission } = useAuth();

  const canAccessRoute = (routePath: string): boolean => {
    if (!user) return false;

    // Define route access rules
    const routeRules: Record<string, { roles?: string[]; permissions?: string[] }> = {
      '/admin': { roles: ['Administrator'] },
      '/users': { roles: ['Administrator'] },
      '/user-management': { roles: ['Administrator'] },
      '/master-data': { roles: ['Administrator', 'Management', 'Product Manager'] },
      '/add-service': { permissions: ['canManageServices'] },
      '/edit-service': { permissions: ['canManageServices'] },
      '/change-request/approve': { permissions: ['canApproveChangeRequests'] },
      '/reports': { permissions: ['canExportData'] },
      '/audit-logs': { roles: ['Administrator'] },
    };

    // Check if route has specific rules
    const rule = routeRules[routePath];
    if (!rule) {
      // No specific rules, allow access for authenticated users
      return true;
    }

    // Check role requirements
    if (rule.roles && !hasAnyRole(rule.roles)) {
      return false;
    }

    // Check permission requirements
    if (rule.permissions && !rule.permissions.every(permission => hasPermission(permission as any))) {
      return false;
    }

    return true;
  };

  const getAccessibleRoutes = (): string[] => {
    const allRoutes = [
      '/',
      '/service',
      '/change-requests',
      '/change-request/new',
      '/add-service',
      '/edit-service',
      '/master-data',
      '/users',
      '/admin',
      '/reports',
      '/audit-logs',
    ];

    return allRoutes.filter(route => canAccessRoute(route));
  };

  const getRestrictedRoutes = (): string[] => {
    const allRoutes = [
      '/',
      '/service',
      '/change-requests',
      '/change-request/new',
      '/add-service',
      '/edit-service',
      '/master-data',
      '/users',
      '/admin',
      '/reports',
      '/audit-logs',
    ];

    return allRoutes.filter(route => !canAccessRoute(route));
  };

  return {
    canAccessRoute,
    getAccessibleRoutes,
    getRestrictedRoutes,
    userRole: user?.role,
  };
};

/**
 * Hook for role-based navigation helpers
 */
export const useRoleBasedNavigation = () => {
  const { user, hasPermission } = useAuth();
  const navigate = useNavigate();

  const navigateWithRoleCheck = (
    path: string, 
    requiredRoles: string[] = [], 
    requiredPermissions: string[] = []
  ) => {
    if (!user) {
      navigate('/login');
      return false;
    }

    // Check role requirements
    if (requiredRoles.length > 0) {
      const hasRequiredRole = requiredRoles.includes(user.role);
      if (!hasRequiredRole) {
        console.warn(`Navigation blocked: User role [${user.role}] not in required roles [${requiredRoles.join(', ')}]`);
        return false;
      }
    }

    // Check permission requirements
    if (requiredPermissions.length > 0) {
      const hasAllPermissions = requiredPermissions.every(permission => 
        hasPermission(permission as any)
      );
      if (!hasAllPermissions) {
        console.warn(`Navigation blocked: User missing required permissions [${requiredPermissions.join(', ')}]`);
        return false;
      }
    }

    navigate(path);
    return true;
  };

  const navigateToAdminPanel = () => {
    return navigateWithRoleCheck('/admin', ['Administrator']);
  };

  const navigateToUserManagement = () => {
    return navigateWithRoleCheck('/users', ['Administrator']);
  };

  const navigateToMasterData = () => {
    return navigateWithRoleCheck('/master-data', ['Administrator', 'Management', 'Product Manager']);
  };

  const navigateToAddService = () => {
    return navigateWithRoleCheck('/add-service', [], ['canManageServices']);
  };

  const navigateToReports = () => {
    return navigateWithRoleCheck('/reports', [], ['canExportData']);
  };

  return {
    navigateWithRoleCheck,
    navigateToAdminPanel,
    navigateToUserManagement,
    navigateToMasterData,
    navigateToAddService,
    navigateToReports,
    userRole: user?.role,
  };
};