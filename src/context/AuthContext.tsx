import React, { createContext, useContext, useReducer, useEffect, useCallback, ReactNode } from 'react';
import { AuthUser, LoginRequest, LoginResponse, AuthError } from '../types';
import { AuthService } from '../services/authService';

// Authentication state interface
interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  isInitialized: boolean;
  permissions: UserPermissions;
  intendedRoute: string | null;
}

// User permissions interface
interface UserPermissions {
  canCreateChangeRequests: boolean;
  canApproveChangeRequests: boolean;
  canManageServices: boolean;
  canManageUsers: boolean;
  canDeleteChangeRequests: boolean;
  canViewAdminPanel: boolean;
  canExportData: boolean;
  canManageNotifications: boolean;
}

// Authentication actions
type AuthAction =
  | { type: 'AUTH_INIT_START' }
  | { type: 'AUTH_INIT_SUCCESS'; payload: AuthUser }
  | { type: 'AUTH_INIT_FAILURE' }
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: AuthUser }
  | { type: 'LOGIN_FAILURE'; payload: AuthError }
  | { type: 'LOGOUT_START' }
  | { type: 'LOGOUT_SUCCESS' }
  | { type: 'LOGOUT_FAILURE'; payload: AuthError }
  | { type: 'TOKEN_REFRESH_START' }
  | { type: 'TOKEN_REFRESH_SUCCESS'; payload: AuthUser }
  | { type: 'TOKEN_REFRESH_FAILURE'; payload: AuthError }
  | { type: 'CLEAR_ERROR' }
  | { type: 'UPDATE_USER'; payload: AuthUser }
  | { type: 'SET_INTENDED_ROUTE'; payload: string | null };

// Authentication context interface
interface AuthContextType {
  // State
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: AuthError | null;
  isInitialized: boolean;
  permissions: UserPermissions;
  intendedRoute: string | null;
  
  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  clearError: () => void;
  updateUser: (user: AuthUser) => void;
  setIntendedRoute: (route: string | null) => void;
  
  // Permission helpers
  hasPermission: (permission: keyof UserPermissions) => boolean;
  hasRole: (role: string | string[]) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  canAccess: (requiredRoles: string[]) => boolean;
}

// Default permissions for unauthenticated users
const defaultPermissions: UserPermissions = {
  canCreateChangeRequests: false,
  canApproveChangeRequests: false,
  canManageServices: false,
  canManageUsers: false,
  canDeleteChangeRequests: false,
  canViewAdminPanel: false,
  canExportData: false,
  canManageNotifications: false,
};

// Get permissions based on user role
const getUserPermissions = (role?: string): UserPermissions => {
  // Default to Requestor permissions if role is undefined, null, or empty
  if (!role || role.trim() === '') {
    console.warn('getUserPermissions called with invalid role:', role, 'defaulting to Requestor permissions');
    return {
      canCreateChangeRequests: true,
      canApproveChangeRequests: false,
      canManageServices: false,
      canManageUsers: false,
      canDeleteChangeRequests: false,
      canViewAdminPanel: false,
      canExportData: false,
      canManageNotifications: false,
    };
  }
  
  switch (role) {
    case 'Administrator':
      return {
        canCreateChangeRequests: true,
        canApproveChangeRequests: true,
        canManageServices: true,
        canManageUsers: true,
        canDeleteChangeRequests: true,
        canViewAdminPanel: true,
        canExportData: true,
        canManageNotifications: true,
      };
    case 'Management':
      return {
        canCreateChangeRequests: true,
        canApproveChangeRequests: true,
        canManageServices: true,
        canManageUsers: false,
        canDeleteChangeRequests: false,
        canViewAdminPanel: false,
        canExportData: true,
        canManageNotifications: true,
      };
    case 'Product Manager':
      return {
        canCreateChangeRequests: true,
        canApproveChangeRequests: false,
        canManageServices: true,
        canManageUsers: false,
        canDeleteChangeRequests: false,
        canViewAdminPanel: false,
        canExportData: true,
        canManageNotifications: true,
      };
    case 'Requestor':
    default:
      return {
        canCreateChangeRequests: true,
        canApproveChangeRequests: false,
        canManageServices: false,
        canManageUsers: false,
        canDeleteChangeRequests: false,
        canViewAdminPanel: false,
        canExportData: false,
        canManageNotifications: false,
      };
  }
};

// Initial state
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitialized: false,
  permissions: defaultPermissions,
  intendedRoute: null,
};

// Auth reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
  switch (action.type) {
    case 'AUTH_INIT_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    
    case 'AUTH_INIT_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
        permissions: getUserPermissions(action.payload?.role),
        error: null,
      };
    
    case 'AUTH_INIT_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
        permissions: defaultPermissions,
        error: null,
        intendedRoute: null,
      };
    
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        permissions: getUserPermissions(action.payload?.role),
        error: null,
      };
    
    case 'LOGIN_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        permissions: defaultPermissions,
        error: action.payload,
      };
    
    case 'LOGOUT_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    
    case 'LOGOUT_SUCCESS':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        permissions: defaultPermissions,
        error: null,
        intendedRoute: null,
      };
    
    case 'LOGOUT_FAILURE':
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    
    case 'TOKEN_REFRESH_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    
    case 'TOKEN_REFRESH_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        permissions: getUserPermissions(action.payload?.role),
        error: null,
      };
    
    case 'TOKEN_REFRESH_FAILURE':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        permissions: defaultPermissions,
        error: action.payload,
      };
    
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
      };
    
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
        permissions: getUserPermissions(action.payload?.role),
      };

    case 'SET_INTENDED_ROUTE':
      return {
        ...state,
        intendedRoute: action.payload,
      };
    
    default:
      return state;
  }
};

// Create auth context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider props
interface AuthProviderProps {
  children: ReactNode;
}

// Token refresh interval (15 minutes)
const TOKEN_REFRESH_INTERVAL = 15 * 60 * 1000;

// Auth provider component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize authentication on app start
  useEffect(() => {
    const initializeAuth = async () => {
      dispatch({ type: 'AUTH_INIT_START' });
      
      try {
        // Initialize auth service
        AuthService.initialize();
        
        // Check if user is authenticated with proper token validation
        const isAuthenticated = AuthService.isAuthenticated();
        
        if (isAuthenticated) {
          // Try to get stored user data quickly
          let user = AuthService.getStoredUser();
          
          if (user) {
            if (!user.role) user.role = 'Requestor';
            dispatch({ type: 'AUTH_INIT_SUCCESS', payload: user });
            return;
          } else {
            // Use token to create basic user info
            const storedToken = AuthService.getAccessToken();
            if (storedToken) {
              try {
                const payload = JSON.parse(atob(storedToken.split('.')[1]));
                const basicUser = {
                  id: payload.sub || payload.user_id || 1,
                  username: payload.username || 'Unknown',
                  email: payload.email || '',
                  full_name: payload.full_name || payload.name || 'Unknown User',
                  role: payload.role || 'Requestor',
                  is_active: true,
                  created_at: new Date().toISOString()
                };
                dispatch({ type: 'AUTH_INIT_SUCCESS', payload: basicUser });
                return;
              } catch (tokenError) {
                AuthService.clearStoredData();
              }
            }
          }
        }
        
        // If we get here, user is not authenticated - proceed immediately
        AuthService.clearStoredData();
        dispatch({ type: 'AUTH_INIT_FAILURE' });
        
      } catch (error) {
        AuthService.clearStoredData();
        dispatch({ type: 'AUTH_INIT_FAILURE' });
      }
    };

    initializeAuth();
  }, []);

  // Set up storage event listener for cross-tab synchronization
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      // Only handle our auth-related storage changes
      if (event.key === 'siitil_access_token' || event.key === 'siitil_user') {
        console.log('Storage change detected:', event.key, event.newValue);
        
        if (event.newValue === null) {
          // Token was removed (logout in another tab)
          console.log('Logout detected in another tab');
          dispatch({ type: 'LOGOUT_SUCCESS' });
        } else if (event.key === 'siitil_user' && event.newValue) {
          // User data was updated in another tab
          try {
            const userData = JSON.parse(event.newValue);
            if (userData && !state.isAuthenticated) {
              console.log('Login detected in another tab');
              dispatch({ type: 'LOGIN_SUCCESS', payload: userData });
            }
          } catch (error) {
            console.warn('Failed to parse user data from storage event:', error);
          }
        }
      }
    };

    // Listen for storage changes (works across tabs)
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [state.isAuthenticated]);

  // Set up automatic token refresh
  useEffect(() => {
    let refreshInterval: number;

    if (state.isAuthenticated && state.user) {
      refreshInterval = setInterval(async () => {
        try {
          if (!AuthService.isAuthenticated()) {
            // Token has expired, attempt refresh
            dispatch({ type: 'TOKEN_REFRESH_START' });
            const response = await AuthService.refreshToken();
            dispatch({ type: 'TOKEN_REFRESH_SUCCESS', payload: response.user });
          }
        } catch (error: any) {
          console.error('Token refresh failed:', error);
          dispatch({ type: 'TOKEN_REFRESH_FAILURE', payload: error });
          // Force logout on refresh failure
          await handleLogout();
        }
      }, TOKEN_REFRESH_INTERVAL) as unknown as number;
    }

    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [state.isAuthenticated]);

  // Login function
  const login = async (credentials: LoginRequest): Promise<void> => {
    dispatch({ type: 'LOGIN_START' });
    
    try {
      const response: LoginResponse = await AuthService.login(credentials);
      
      // Debug logging
      console.log('Login response:', response);
      console.log('User data:', response.user);
      
      // Validate that user data exists and has required fields
      if (!response.user) {
        throw new Error('Login response missing user data');
      }
      
      if (!response.user.role) {
        console.warn('User role is missing, setting default role');
        response.user.role = 'Requestor';
      }
      
      dispatch({ type: 'LOGIN_SUCCESS', payload: response.user });
    } catch (error: any) {
      console.error('Login error:', error);
      dispatch({ type: 'LOGIN_FAILURE', payload: error });
      throw error;
    }
  };

  // Logout function
  const handleLogout = async (): Promise<void> => {
    console.log('AuthContext: Starting logout process'); // Debug log
    dispatch({ type: 'LOGOUT_START' });
    
    try {
      await AuthService.logout();
      console.log('AuthContext: Logout successful'); // Debug log
      dispatch({ type: 'LOGOUT_SUCCESS' });
    } catch (error: any) {
      console.error('Logout error:', error);
      dispatch({ type: 'LOGOUT_FAILURE', payload: error });
      // Force logout even if server request fails
      AuthService.clearStoredData();
      dispatch({ type: 'LOGOUT_SUCCESS' });
    }
  };

  // Refresh token function
  const refreshToken = async (): Promise<void> => {
    dispatch({ type: 'TOKEN_REFRESH_START' });
    
    try {
      const response = await AuthService.refreshToken();
      dispatch({ type: 'TOKEN_REFRESH_SUCCESS', payload: response.user });
    } catch (error: any) {
      dispatch({ type: 'TOKEN_REFRESH_FAILURE', payload: error });
      throw error;
    }
  };

  // Clear error function
  const clearError = (): void => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  // Update user function
  const updateUser = (user: AuthUser): void => {
    dispatch({ type: 'UPDATE_USER', payload: user });
  };

  // Set intended route function
  const setIntendedRoute = useCallback((route: string | null): void => {
    if (state.intendedRoute !== route) {
      dispatch({ type: 'SET_INTENDED_ROUTE', payload: route });
    }
  }, [state.intendedRoute]);

  // Permission helper functions
  const hasPermission = (permission: keyof UserPermissions): boolean => {
    return state.permissions[permission];
  };

  const hasRole = (role: string | string[]): boolean => {
    if (!state.user) return false;
    
    if (Array.isArray(role)) {
      return role.includes(state.user.role);
    }
    
    return state.user.role === role;
  };

  const hasAnyRole = (roles: string[]): boolean => {
    if (!state.user) return false;
    return roles.includes(state.user.role);
  };

  const canAccess = (requiredRoles: string[]): boolean => {
    if (!state.user || !state.isAuthenticated) return false;
    return requiredRoles.includes(state.user.role);
  };

  // Context value
  const contextValue: AuthContextType = {
    // State
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    error: state.error,
    isInitialized: state.isInitialized,
    permissions: state.permissions,
    intendedRoute: state.intendedRoute,
    
    // Actions
    login,
    logout: handleLogout,
    refreshToken,
    clearError,
    updateUser,
    setIntendedRoute,
    
    // Permission helpers
    hasPermission,
    hasRole,
    hasAnyRole,
    canAccess,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

// Higher-order component for requiring authentication
export const withAuth = <P extends object>(
  Component: React.ComponentType<P>
): React.FC<P> => {
  return (props: P) => {
    const { isAuthenticated, isInitialized } = useAuth();
    
    if (!isInitialized) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-golden-yellow"></div>
        </div>
      );
    }
    
    if (!isAuthenticated) {
      // Redirect to login page
      window.location.href = '/login';
      return null;
    }
    
    return <Component {...props} />;
  };
};

// Higher-order component for requiring specific roles
export const withRole = <P extends object>(
  Component: React.ComponentType<P>,
  requiredRoles: string[]
): React.FC<P> => {
  return (props: P) => {
    const { canAccess, isAuthenticated, isInitialized } = useAuth();
    
    if (!isInitialized) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-golden-yellow"></div>
        </div>
      );
    }
    
    if (!isAuthenticated) {
      window.location.href = '/login';
      return null;
    }
    
    if (!canAccess(requiredRoles)) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h2>
            <p className="text-gray-600">You don't have permission to access this page.</p>
          </div>
        </div>
      );
    }
    
    return <Component {...props} />;
  };
};
