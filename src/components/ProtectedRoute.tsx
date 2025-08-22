import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';
import AccessDenied from './AccessDenied';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  fallbackPath?: string;
  showAccessDenied?: boolean;
}

/**
 * Enhanced ProtectedRoute component with role-based authorization
 * Supports authentication checks, role requirements, and permission requirements
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRoles = [],
  requiredPermissions = [],
  fallbackPath = '/login',
  showAccessDenied = true,
}) => {
  const { 
    isAuthenticated, 
    isLoading, 
    isInitialized, 
    user, 
    hasRole, 
    hasAnyRole, 
    hasPermission,
    setIntendedRoute
  } = useAuth();
  const location = useLocation();

  // Show loading spinner while authentication is being initialized
  if (!isInitialized || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    // Set the current location as intended route
    setIntendedRoute(location.pathname + location.search);
    return <Navigate to={fallbackPath} replace />;
  }

  // Check role requirements
  if (requiredRoles.length > 0) {
    const hasRequiredRole = hasAnyRole(requiredRoles);
    
    if (!hasRequiredRole) {
      if (showAccessDenied) {
        return (
          <AccessDenied 
            message="You don't have the required role to access this page."
            requiredRoles={requiredRoles}
            userRole={user?.role}
          />
        );
      }
      return <Navigate to="/" replace />;
    }
  }

  // Check permission requirements
  if (requiredPermissions.length > 0) {
    const hasAllPermissions = requiredPermissions.every(permission => 
      hasPermission(permission as any)
    );
    
    if (!hasAllPermissions) {
      if (showAccessDenied) {
        return (
          <AccessDenied 
            message="You don't have the required permissions to access this page."
            requiredPermissions={requiredPermissions}
          />
        );
      }
      return <Navigate to="/" replace />;
    }
  }

  // All checks passed, render the protected content
  return <>{children}</>;
};

export default ProtectedRoute;