import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import { AuthProvider, useAuth } from '../AuthContext';
import { AuthService } from '../../services/authService';
import { AuthUser, LoginRequest } from '../../types';

// Mock AuthService
vi.mock('../../services/authService', () => ({
  AuthService: {
    initialize: vi.fn(),
    isAuthenticated: vi.fn(),
    getStoredUser: vi.fn(),
    getCurrentUser: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    refreshToken: vi.fn(),
    clearStoredData: vi.fn(),
  },
}));

// Test component that uses the auth context
const TestComponent: React.FC = () => {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    isInitialized,
    permissions,
    login,
    logout,
    hasPermission,
    hasRole,
    canAccess,
  } = useAuth();

  return (
    <div>
      <div data-testid="user">{user ? JSON.stringify(user) : 'null'}</div>
      <div data-testid="isAuthenticated">{isAuthenticated.toString()}</div>
      <div data-testid="isLoading">{isLoading.toString()}</div>
      <div data-testid="error">{error ? JSON.stringify(error) : 'null'}</div>
      <div data-testid="isInitialized">{isInitialized.toString()}</div>
      <div data-testid="permissions">{JSON.stringify(permissions)}</div>
      <div data-testid="canCreateChangeRequests">{hasPermission('canCreateChangeRequests').toString()}</div>
      <div data-testid="isAdmin">{hasRole('Administrator').toString()}</div>
      <div data-testid="canAccessAdmin">{canAccess(['Administrator']).toString()}</div>
      <button onClick={() => login({ username: 'test', password: 'test' })}>Login</button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
};

const renderWithAuthProvider = () => {
  return render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  );
};

describe('AuthContext', () => {
  const mockUser: AuthUser = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    full_name: 'Test User',
    role: 'Administrator',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('initialization', () => {
    it('should initialize with default state', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(false);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isInitialized')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('user')).toHaveTextContent('null');
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      expect(screen.getByTestId('isLoading')).toHaveTextContent('false');
      expect(screen.getByTestId('error')).toHaveTextContent('null');
    });

    it('should initialize with stored user data', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(true);
      vi.mocked(AuthService.getStoredUser).mockReturnValue(mockUser);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isInitialized')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
    });

    it('should handle initialization errors', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {
        throw new Error('Initialization failed');
      });

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isInitialized')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  describe('login', () => {
    it('should handle successful login', async () => {
      const loginResponse = {
        access_token: 'token',
        refresh_token: 'refresh',
        user: mockUser,
        expires_in: 900,
      };

      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(false);
      vi.mocked(AuthService.login).mockResolvedValue(loginResponse);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isInitialized')).toHaveTextContent('true');
      });

      const loginButton = screen.getByText('Login');
      
      await act(async () => {
        loginButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('user')).toHaveTextContent(JSON.stringify(mockUser));
      expect(AuthService.login).toHaveBeenCalledWith({ username: 'test', password: 'test' });
    });

    it('should handle login errors', async () => {
      const loginError = {
        error: 'Invalid credentials',
        message: 'Username or password is incorrect',
        code: '401',
      };

      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(false);
      vi.mocked(AuthService.login).mockRejectedValue(loginError);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isInitialized')).toHaveTextContent('true');
      });

      const loginButton = screen.getByText('Login');
      
      await act(async () => {
        loginButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('error')).toHaveTextContent(JSON.stringify(loginError));
      });

      expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
    });
  });

  describe('logout', () => {
    it('should handle successful logout', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(true);
      vi.mocked(AuthService.getStoredUser).mockReturnValue(mockUser);
      vi.mocked(AuthService.logout).mockResolvedValue();

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });

      const logoutButton = screen.getByText('Logout');
      
      await act(async () => {
        logoutButton.click();
      });

      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('false');
      });

      expect(screen.getByTestId('user')).toHaveTextContent('null');
      expect(AuthService.logout).toHaveBeenCalled();
    });
  });

  describe('permissions', () => {
    it('should calculate correct permissions for Administrator', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(true);
      vi.mocked(AuthService.getStoredUser).mockReturnValue(mockUser);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('canCreateChangeRequests')).toHaveTextContent('true');
      expect(screen.getByTestId('isAdmin')).toHaveTextContent('true');
      expect(screen.getByTestId('canAccessAdmin')).toHaveTextContent('true');

      const permissions = JSON.parse(screen.getByTestId('permissions').textContent || '{}');
      expect(permissions.canManageUsers).toBe(true);
      expect(permissions.canApproveChangeRequests).toBe(true);
    });

    it('should calculate correct permissions for Requestor', async () => {
      const requestorUser = { ...mockUser, role: 'Requestor' as const };
      
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(true);
      vi.mocked(AuthService.getStoredUser).mockReturnValue(requestorUser);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('canCreateChangeRequests')).toHaveTextContent('true');
      expect(screen.getByTestId('isAdmin')).toHaveTextContent('false');
      expect(screen.getByTestId('canAccessAdmin')).toHaveTextContent('false');

      const permissions = JSON.parse(screen.getByTestId('permissions').textContent || '{}');
      expect(permissions.canManageUsers).toBe(false);
      expect(permissions.canApproveChangeRequests).toBe(false);
    });

    it('should handle missing role gracefully', async () => {
      const userWithoutRole = { ...mockUser, role: '' as any };
      
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(true);
      vi.mocked(AuthService.getStoredUser).mockReturnValue(userWithoutRole);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isAuthenticated')).toHaveTextContent('true');
      });

      // Should default to Requestor permissions
      const permissions = JSON.parse(screen.getByTestId('permissions').textContent || '{}');
      expect(permissions.canCreateChangeRequests).toBe(true);
      expect(permissions.canManageUsers).toBe(false);
    });
  });

  describe('role checking', () => {
    it('should check single role correctly', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(true);
      vi.mocked(AuthService.getStoredUser).mockReturnValue(mockUser);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isAdmin')).toHaveTextContent('true');
      });
    });

    it('should return false for unauthenticated users', async () => {
      vi.mocked(AuthService.initialize).mockImplementation(() => {});
      vi.mocked(AuthService.isAuthenticated).mockReturnValue(false);

      renderWithAuthProvider();

      await waitFor(() => {
        expect(screen.getByTestId('isInitialized')).toHaveTextContent('true');
      });

      expect(screen.getByTestId('isAdmin')).toHaveTextContent('false');
      expect(screen.getByTestId('canAccessAdmin')).toHaveTextContent('false');
    });
  });
});