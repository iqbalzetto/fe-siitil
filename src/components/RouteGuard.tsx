import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNavigationGuard } from '../hooks/useNavigationGuard';

interface RouteGuardProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  redirectTo?: string;
  showToast?: boolean;
}

/**
 * RouteGuard component that can be used to wrap components with navigation guards
 * This is different from ProtectedRoute as it doesn't replace the component, 
 * but adds guard logic to existing components
 */
const RouteGuard: React.FC<RouteGuardProps> = ({
  children,
  requiredRoles = [],
  requiredPermissions = [],
  redirectTo = '/',
  showToast = true,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Use the navigation guard hook
  const { isAuthorized, hasRequiredAccess } = useNavigationGuard({
    requiredRoles,
    requiredPermissions,
    redirectTo,
    onAccessDenied: (reason) => {
      if (showToast) {
        console.warn(`Route access denied: ${reason}`);
        // You can integrate with a toast system here
      }
    },
  });

  useEffect(() => {
    // Additional client-side check
    if (isAuthorized && !hasRequiredAccess()) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthorized, hasRequiredAccess, navigate, redirectTo]);

  // If user doesn't have access, the navigation guard will handle the redirect
  // We still render children here because the guard handles the navigation
  return <>{children}</>;
};

export default RouteGuard;