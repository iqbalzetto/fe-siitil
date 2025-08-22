/**
 * Route configuration with role-based access control
 */

export interface RouteConfig {
  path: string;
  name: string;
  component?: string;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  isPublic?: boolean;
  showInNavigation?: boolean;
  icon?: string;
  description?: string;
  children?: RouteConfig[];
}

export const routeConfigs: RouteConfig[] = [
  // Public routes
  {
    path: '/login',
    name: 'Login',
    isPublic: true,
    showInNavigation: false,
    description: 'User login page',
  },

  // Main application routes
  {
    path: '/',
    name: 'Home',
    showInNavigation: true,
    icon: 'Home',
    description: 'Dashboard and quick access to main features',
  },
  {
    path: '/services',
    name: 'Service Catalog',
    showInNavigation: true,
    icon: 'Package',
    description: 'Browse and manage IT services',
  },
  {
    path: '/service/:id',
    name: 'Service Details',
    showInNavigation: false,
    description: 'View detailed information about a service',
  },
  {
    path: '/change-requests',
    name: 'Change Requests',
    showInNavigation: true,
    icon: 'GitBranch',
    description: 'View and manage change requests',
  },
  {
    path: '/change-request/:id',
    name: 'Change Request Details',
    showInNavigation: false,
    description: 'View detailed information about a change request',
  },

  // Routes requiring specific permissions
  {
    path: '/add-service',
    name: 'Add Service',
    requiredPermissions: ['canManageServices'],
    showInNavigation: false,
    description: 'Create a new service',
  },
  {
    path: '/edit-service/:id',
    name: 'Edit Service',
    requiredPermissions: ['canManageServices'],
    showInNavigation: false,
    description: 'Edit an existing service',
  },
  {
    path: '/change-request/new',
    name: 'New Change Request',
    requiredPermissions: ['canCreateChangeRequests'],
    showInNavigation: false,
    description: 'Create a new change request',
  },
  {
    path: '/change-request/new/:productId',
    name: 'New Change Request for Product',
    requiredPermissions: ['canCreateChangeRequests'],
    showInNavigation: false,
    description: 'Create a new change request for a specific product',
  },
  {
    path: '/change-request/edit/:id',
    name: 'Edit Change Request',
    requiredPermissions: ['canApproveChangeRequests'],
    showInNavigation: false,
    description: 'Edit and approve change requests',
  },

  // Management routes
  {
    path: '/products',
    name: 'Products',
    requiredRoles: ['Administrator', 'Management', 'Product Manager'],
    showInNavigation: true,
    icon: 'Package',
    description: 'Manage products and their configurations',
  },
  {
    path: '/master-data',
    name: 'Master Data',
    requiredRoles: ['Administrator', 'Management', 'Product Manager'],
    showInNavigation: true,
    icon: 'Settings',
    description: 'Manage master data and system configuration',
  },
  {
    path: '/reports',
    name: 'Reports',
    requiredPermissions: ['canExportData'],
    showInNavigation: true,
    icon: 'BarChart3',
    description: 'Generate and export reports',
  },

  // Admin-only routes
  {
    path: '/admin',
    name: 'Admin Panel',
    requiredRoles: ['Administrator'],
    showInNavigation: true,
    icon: 'Shield',
    description: 'Administrative functions and system management',
    children: [
      {
        path: '/admin/dashboard',
        name: 'Admin Dashboard',
        requiredRoles: ['Administrator'],
        showInNavigation: false,
        description: 'Administrative dashboard with system overview',
      },
      {
        path: '/admin/settings',
        name: 'System Settings',
        requiredRoles: ['Administrator'],
        showInNavigation: false,
        description: 'Configure system-wide settings',
      },
    ],
  },
  {
    path: '/users',
    name: 'User Management',
    requiredRoles: ['Administrator'],
    showInNavigation: true,
    icon: 'Users',
    description: 'Manage users, roles, and permissions',
    children: [
      {
        path: '/users/list',
        name: 'User List',
        requiredRoles: ['Administrator'],
        showInNavigation: false,
        description: 'View and manage all users',
      },
      {
        path: '/users/create',
        name: 'Create User',
        requiredRoles: ['Administrator'],
        showInNavigation: false,
        description: 'Create a new user account',
      },
      {
        path: '/users/edit/:id',
        name: 'Edit User',
        requiredRoles: ['Administrator'],
        showInNavigation: false,
        description: 'Edit user information and permissions',
      },
    ],
  },

  // Audit and monitoring routes
  {
    path: '/audit-logs',
    name: 'Audit Logs',
    requiredRoles: ['Administrator'],
    showInNavigation: false,
    icon: 'FileText',
    description: 'View system audit logs and security events',
  },
];

/**
 * Get routes that should be shown in navigation for a specific user
 */
export const getNavigationRoutes = (userRole?: string, permissions?: any): RouteConfig[] => {
  return routeConfigs.filter(route => {
    // Skip routes not meant for navigation
    if (!route.showInNavigation) return false;

    // Check role requirements
    if (route.requiredRoles && route.requiredRoles.length > 0) {
      if (!userRole || !route.requiredRoles.includes(userRole)) {
        return false;
      }
    }

    // Check permission requirements
    if (route.requiredPermissions && route.requiredPermissions.length > 0 && permissions) {
      const hasAllPermissions = route.requiredPermissions.every(permission => 
        permissions[permission] === true
      );
      if (!hasAllPermissions) {
        return false;
      }
    }

    return true;
  });
};

/**
 * Check if a user can access a specific route
 */
export const canAccessRoute = (
  routePath: string, 
  userRole?: string, 
  permissions?: any
): boolean => {
  const route = routeConfigs.find(r => r.path === routePath);
  if (!route) return true; // Allow access to undefined routes (will be handled by 404)

  // Public routes are always accessible
  if (route.isPublic) return true;

  // Check authentication (if we reach here, user should be authenticated)
  if (!userRole) return false;

  // Check role requirements
  if (route.requiredRoles && route.requiredRoles.length > 0) {
    if (!route.requiredRoles.includes(userRole)) {
      return false;
    }
  }

  // Check permission requirements
  if (route.requiredPermissions && route.requiredPermissions.length > 0 && permissions) {
    const hasAllPermissions = route.requiredPermissions.every(permission => 
      permissions[permission] === true
    );
    if (!hasAllPermissions) {
      return false;
    }
  }

  return true;
};

/**
 * Get route configuration by path
 */
export const getRouteConfig = (routePath: string): RouteConfig | undefined => {
  return routeConfigs.find(route => route.path === routePath);
};

/**
 * Get all accessible routes for a user
 */
export const getAccessibleRoutes = (userRole?: string, permissions?: any): RouteConfig[] => {
  return routeConfigs.filter(route => canAccessRoute(route.path, userRole, permissions));
};

/**
 * Get restricted routes for a user (routes they cannot access)
 */
export const getRestrictedRoutes = (userRole?: string, permissions?: any): RouteConfig[] => {
  return routeConfigs.filter(route => !canAccessRoute(route.path, userRole, permissions));
};