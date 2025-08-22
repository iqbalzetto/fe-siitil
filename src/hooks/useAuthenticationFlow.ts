/**
 * Enhanced Authentication Flow Hook
 * Provides comprehensive authentication state management and utilities
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { AuthService } from '../services/authService';
import { SessionManager } from '../services/sessionManager';
import { TokenStorage } from '../services/tokenStorage';
import { LoginRequest, AuthUser, AuthError } from '../types';

export interface AuthenticationFlowState {
  // Authentication state
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;
  user: AuthUser | null;
  error: AuthError | null;
  
  // Session state
  sessionInfo: {
    isActive: boolean;
    expiresAt: Date | null;
    timeUntilExpiry: number;
    willExpireSoon: boolean;
  };
  
  // Storage state
  storageInfo: {
    hasTokens: boolean;
    storageType: 'localStorage' | 'sessionStorage' | 'none';
    isExpired: boolean;
    willExpireSoon: boolean;
    expiresAt: Date | null;
  };
}

export interface AuthenticationFlowActions {
  // Authentication actions
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<void>;
  
  // Session actions
  extendSession: () => Promise<boolean>;
  checkSession: () => void;
  
  // Utility actions
  clearError: () => void;
  clearAllData: () => void;
  getDebugInfo: () => any;
}

export interface UseAuthenticationFlowOptions {
  autoRefresh?: boolean;
  refreshThreshold?: number; // minutes before expiry to auto-refresh
  sessionWarning?: boolean;
  onSessionWarning?: (timeLeft: number) => void;
  onSessionExpiry?: () => void;
  onAuthError?: (error: AuthError) => void;
}

export const useAuthenticationFlow = (
  options: UseAuthenticationFlowOptions = {}
) => {
  const {
    autoRefresh = true,
    refreshThreshold = 5,
    sessionWarning = true,
    onSessionWarning,
    onSessionExpiry,
    onAuthError,
  } = options;

  const auth = useAuth();
  const [sessionInfo, setSessionInfo] = useState(SessionManager.getSessionInfo());
  const [storageInfo, setStorageInfo] = useState(TokenStorage.getStorageInfo());
  
  // Refs to track intervals and prevent memory leaks
  const sessionCheckInterval = useRef<number | null>(null);
  const refreshTimeout = useRef<number | null>(null);
  
  // Update session and storage info
  const updateInfo = useCallback(() => {
    setSessionInfo(SessionManager.getSessionInfo());
    setStorageInfo(TokenStorage.getStorageInfo());
  }, []);

  // Auto-refresh token when it's about to expire
  const scheduleTokenRefresh = useCallback(async () => {
    if (!autoRefresh || !auth.isAuthenticated) return;

    const timeUntilExpiry = sessionInfo.timeUntilExpiry;
    const refreshTime = refreshThreshold * 60 * 1000; // Convert to milliseconds

    // Clear existing timeout
    if (refreshTimeout.current) {
      clearTimeout(refreshTimeout.current);
    }

    // Schedule refresh if token will expire soon
    if (timeUntilExpiry > refreshTime && timeUntilExpiry > 0) {
      const delay = timeUntilExpiry - refreshTime;
      
      refreshTimeout.current = setTimeout(async () => {
        try {
          await auth.refreshToken();
          updateInfo();
        } catch (error) {
          console.error('Auto token refresh failed:', error);
          if (onAuthError) {
            onAuthError(error as AuthError);
          }
        }
      }, delay) as unknown as number;
    }
  }, [auth, autoRefresh, refreshThreshold, sessionInfo.timeUntilExpiry, onAuthError, updateInfo]);

  // Enhanced login with better error handling
  const enhancedLogin = useCallback(async (credentials: LoginRequest) => {
    try {
      await auth.login(credentials);
      updateInfo();
    } catch (error) {
      if (onAuthError) {
        onAuthError(error as AuthError);
      }
      throw error;
    }
  }, [auth, onAuthError, updateInfo]);

  // Enhanced logout with cleanup
  const enhancedLogout = useCallback(async () => {
    try {
      // Clear all timeouts and intervals
      if (refreshTimeout.current) {
        clearTimeout(refreshTimeout.current);
      }
      if (sessionCheckInterval.current) {
        clearInterval(sessionCheckInterval.current);
      }
      
      // Stop session monitoring
      SessionManager.stopMonitoring();
      
      // Perform logout
      await auth.logout();
      
      updateInfo();
    } catch (error) {
      console.error('Logout error:', error);
      // Force cleanup even if logout fails
      TokenStorage.clearTokens();
      updateInfo();
    }
  }, [auth, updateInfo]);

  // Enhanced token refresh
  const enhancedRefreshToken = useCallback(async () => {
    try {
      await auth.refreshToken();
      updateInfo();
    } catch (error) {
      if (onAuthError) {
        onAuthError(error as AuthError);
      }
      throw error;
    }
  }, [auth, onAuthError, updateInfo]);

  // Extend session
  const extendSession = useCallback(async (): Promise<boolean> => {
    try {
      const success = await SessionManager.extendSession();
      updateInfo();
      return success;
    } catch (error) {
      console.error('Session extension failed:', error);
      return false;
    }
  }, [updateInfo]);

  // Check session status
  const checkSession = useCallback(() => {
    updateInfo();
  }, [updateInfo]);

  // Clear all authentication data
  const clearAllData = useCallback(() => {
    // Clear timeouts and intervals
    if (refreshTimeout.current) {
      clearTimeout(refreshTimeout.current);
    }
    if (sessionCheckInterval.current) {
      clearInterval(sessionCheckInterval.current);
    }
    
    // Stop session monitoring
    SessionManager.stopMonitoring();
    
    // Clear stored data
    AuthService.clearStoredData();
    
    // Update info
    updateInfo();
  }, [updateInfo]);

  // Get debug information
  const getDebugInfo = useCallback(() => {
    return {
      authContext: {
        isAuthenticated: auth.isAuthenticated,
        isLoading: auth.isLoading,
        isInitialized: auth.isInitialized,
        user: auth.user,
        error: auth.error,
        permissions: auth.permissions,
      },
      sessionInfo,
      storageInfo,
      authService: {
        isAuthenticated: AuthService.isAuthenticated(),
        isTokenExpiringSoon: AuthService.isTokenExpiringSoon(),
        tokenExpiration: AuthService.getTokenExpiration(),
        storageInfo: AuthService.getStorageInfo(),
      },
      options: {
        autoRefresh,
        refreshThreshold,
        sessionWarning,
      },
    };
  }, [auth, sessionInfo, storageInfo, autoRefresh, refreshThreshold, sessionWarning]);

  // Set up session monitoring
  useEffect(() => {
    if (sessionWarning && auth.isAuthenticated) {
      // Set up session warning callbacks
      const unsubscribeWarning = SessionManager.onSessionWarning((timeLeft) => {
        updateInfo();
        if (onSessionWarning) {
          onSessionWarning(timeLeft);
        }
      });

      const unsubscribeExpiry = SessionManager.onSessionExpiry(() => {
        updateInfo();
        if (onSessionExpiry) {
          onSessionExpiry();
        }
      });

      // Start monitoring
      SessionManager.startMonitoring();

      return () => {
        unsubscribeWarning();
        unsubscribeExpiry();
        SessionManager.stopMonitoring();
      };
    }
  }, [auth.isAuthenticated, sessionWarning, onSessionWarning, onSessionExpiry, updateInfo]);

  // Set up auto-refresh
  useEffect(() => {
    if (auth.isAuthenticated) {
      scheduleTokenRefresh();
    }

    return () => {
      if (refreshTimeout.current) {
        clearTimeout(refreshTimeout.current);
      }
    };
  }, [auth.isAuthenticated, scheduleTokenRefresh]);

  // Set up periodic info updates
  useEffect(() => {
    if (auth.isAuthenticated) {
      sessionCheckInterval.current = setInterval(() => {
        updateInfo();
      }, 30000) as unknown as number; // Update every 30 seconds

      return () => {
        if (sessionCheckInterval.current) {
          clearInterval(sessionCheckInterval.current);
        }
      };
    }
  }, [auth.isAuthenticated, updateInfo]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (refreshTimeout.current) {
        clearTimeout(refreshTimeout.current);
      }
      if (sessionCheckInterval.current) {
        clearInterval(sessionCheckInterval.current);
      }
      SessionManager.cleanup();
    };
  }, []);

  // Combine state
  const state: AuthenticationFlowState = {
    isAuthenticated: auth.isAuthenticated,
    isLoading: auth.isLoading,
    isInitialized: auth.isInitialized,
    user: auth.user,
    error: auth.error,
    sessionInfo,
    storageInfo,
  };

  // Combine actions
  const actions: AuthenticationFlowActions = {
    login: enhancedLogin,
    logout: enhancedLogout,
    refreshToken: enhancedRefreshToken,
    extendSession,
    checkSession,
    clearError: auth.clearError,
    clearAllData,
    getDebugInfo,
  };

  return {
    ...state,
    ...actions,
    // Additional utilities from auth context
    permissions: auth.permissions,
    hasPermission: auth.hasPermission,
    hasRole: auth.hasRole,
    hasAnyRole: auth.hasAnyRole,
    canAccess: auth.canAccess,
  };
};