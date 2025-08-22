import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AuthService } from '../authService';
import { httpClient } from '../httpClient';
import { LoginRequest, LoginResponse, AuthUser } from '../../types';

// Mock httpClient
vi.mock('../httpClient', () => ({
  httpClient: {
    post: vi.fn(),
    get: vi.fn(),
    setHeader: vi.fn(),
    removeHeader: vi.fn(),
  },
}));

describe('AuthService', () => {
  const mockUser: AuthUser = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    full_name: 'Test User',
    role: 'Requestor',
    is_active: true,
    created_at: '2024-01-01T00:00:00Z',
  };

  const mockLoginResponse: LoginResponse = {
    access_token: 'mock-access-token',
    refresh_token: 'mock-refresh-token',
    user: mockUser,
    expires_in: 900, // 15 minutes
  };

  const mockLoginRequest: LoginRequest = {
    username: 'testuser',
    password: 'password123',
    remember_me: false,
  };

  beforeEach(() => {
    // Clear all storage
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    AuthService.clearStoredData();
  });

  describe('login', () => {
    it('should login successfully and store tokens', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      const result = await AuthService.login(mockLoginRequest);

      expect(httpClient.post).toHaveBeenCalledWith('/v1/auth/login', mockLoginRequest);
      expect(httpClient.setHeader).toHaveBeenCalledWith('Authorization', 'Bearer mock-access-token');
      expect(result).toEqual(mockLoginResponse);

      // Check tokens are stored in sessionStorage (remember_me = false)
      expect(sessionStorage.getItem('siitil_access_token')).toBe('mock-access-token');
      expect(sessionStorage.getItem('siitil_refresh_token')).toBe('mock-refresh-token');
      expect(sessionStorage.getItem('siitil_user')).toBe(JSON.stringify(mockUser));
    });

    it('should store tokens in localStorage when remember_me is true', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      const loginRequestWithRemember = { ...mockLoginRequest, remember_me: true };
      await AuthService.login(loginRequestWithRemember);

      // Check tokens are stored in localStorage
      expect(localStorage.getItem('siitil_access_token')).toBe('mock-access-token');
      expect(localStorage.getItem('siitil_refresh_token')).toBe('mock-refresh-token');
      expect(localStorage.getItem('siitil_user')).toBe(JSON.stringify(mockUser));
    });

    it('should handle login errors', async () => {
      const mockError = {
        response: {
          status: 401,
          data: {
            error: 'Invalid credentials',
            message: 'Username or password is incorrect',
          },
        },
      };

      vi.mocked(httpClient.post).mockRejectedValue(mockError);

      await expect(AuthService.login(mockLoginRequest)).rejects.toMatchObject({
        error: 'Invalid credentials',
        message: 'Username or password is incorrect',
        code: '401',
      });
    });

    it('should handle network errors', async () => {
      const networkError = {
        code: 'NETWORK_ERROR',
        message: 'Network Error',
      };

      vi.mocked(httpClient.post).mockRejectedValue(networkError);

      await expect(AuthService.login(mockLoginRequest)).rejects.toMatchObject({
        error: 'Network Error',
        message: 'Unable to connect to the server. Please check your connection.',
        code: 'NETWORK_ERROR',
      });
    });
  });

  describe('logout', () => {
    beforeEach(() => {
      // Set up stored tokens
      sessionStorage.setItem('siitil_access_token', 'mock-access-token');
      sessionStorage.setItem('siitil_refresh_token', 'mock-refresh-token');
      sessionStorage.setItem('siitil_user', JSON.stringify(mockUser));
    });

    it('should logout successfully and clear stored data', async () => {
      vi.mocked(httpClient.post).mockResolvedValue({ data: {} });

      await AuthService.logout();

      expect(httpClient.post).toHaveBeenCalledWith('/v1/auth/logout', {});
      expect(httpClient.removeHeader).toHaveBeenCalledWith('Authorization');

      // Check all data is cleared
      expect(sessionStorage.getItem('siitil_access_token')).toBeNull();
      expect(sessionStorage.getItem('siitil_refresh_token')).toBeNull();
      expect(sessionStorage.getItem('siitil_user')).toBeNull();
    });

    it('should clear data even if logout request fails', async () => {
      vi.mocked(httpClient.post).mockRejectedValue(new Error('Network error'));

      await AuthService.logout();

      expect(httpClient.removeHeader).toHaveBeenCalledWith('Authorization');
      expect(sessionStorage.getItem('siitil_access_token')).toBeNull();
    });
  });

  describe('refreshToken', () => {
    beforeEach(() => {
      sessionStorage.setItem('siitil_refresh_token', 'mock-refresh-token');
    });

    it('should refresh token successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: mockLoginResponse,
        },
      };

      vi.mocked(httpClient.post).mockResolvedValue(mockResponse);

      const result = await AuthService.refreshToken();

      expect(httpClient.post).toHaveBeenCalledWith('/v1/auth/refresh', {
        refresh_token: 'mock-refresh-token',
      });
      expect(result).toEqual(mockLoginResponse);
    });

    it('should handle refresh token errors', async () => {
      vi.mocked(httpClient.post).mockRejectedValue({
        response: {
          status: 401,
          data: { error: 'Invalid refresh token' },
        },
      });

      await expect(AuthService.refreshToken()).rejects.toMatchObject({
        error: 'Invalid refresh token',
      });

      // Should clear stored data on refresh failure
      expect(sessionStorage.getItem('siitil_access_token')).toBeNull();
    });
  });

  describe('getCurrentUser', () => {
    it('should get current user successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: mockUser,
        },
      };

      vi.mocked(httpClient.get).mockResolvedValue(mockResponse);

      const result = await AuthService.getCurrentUser();

      expect(httpClient.get).toHaveBeenCalledWith('/v1/auth/me');
      expect(result).toEqual(mockUser);
    });
  });

  describe('isAuthenticated', () => {
    it('should return false when no token exists', () => {
      expect(AuthService.isAuthenticated()).toBe(false);
    });

    it('should return false when token is expired', () => {
      // Create an expired token (exp in the past)
      const expiredPayload = {
        exp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        user_id: 1,
      };
      const expiredToken = `header.${btoa(JSON.stringify(expiredPayload))}.signature`;
      
      sessionStorage.setItem('siitil_access_token', expiredToken);

      expect(AuthService.isAuthenticated()).toBe(false);
    });

    it('should return true when token is valid', () => {
      // Create a valid token (exp in the future)
      const validPayload = {
        exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
        user_id: 1,
      };
      const validToken = `header.${btoa(JSON.stringify(validPayload))}.signature`;
      const expiresAt = Date.now() + 3600000; // 1 hour from now in milliseconds
      
      // Store token using TokenStorage to ensure consistency
      sessionStorage.setItem('siitil_access_token', validToken);
      sessionStorage.setItem('siitil_refresh_token', 'refresh-token');
      sessionStorage.setItem('siitil_expires_at', expiresAt.toString());

      expect(AuthService.isAuthenticated()).toBe(true);
    });
  });

  describe('isTokenExpiringSoon', () => {
    it('should return true when token expires within 5 minutes', () => {
      const soonToExpirePayload = {
        exp: Math.floor(Date.now() / 1000) + 240, // 4 minutes from now
        user_id: 1,
      };
      const token = `header.${btoa(JSON.stringify(soonToExpirePayload))}.signature`;
      
      sessionStorage.setItem('siitil_access_token', token);

      expect(AuthService.isTokenExpiringSoon()).toBe(true);
    });

    it('should return false when token expires after 5 minutes', () => {
      const notExpiringSoonPayload = {
        exp: Math.floor(Date.now() / 1000) + 600, // 10 minutes from now
        user_id: 1,
      };
      const token = `header.${btoa(JSON.stringify(notExpiringSoonPayload))}.signature`;
      const expiresAt = Date.now() + 600000; // 10 minutes from now in milliseconds
      
      // Store token using TokenStorage to ensure consistency
      sessionStorage.setItem('siitil_access_token', token);
      sessionStorage.setItem('siitil_refresh_token', 'refresh-token');
      sessionStorage.setItem('siitil_expires_at', expiresAt.toString());

      expect(AuthService.isTokenExpiringSoon()).toBe(false);
    });
  });

  describe('getUserPermissions', () => {
    it('should return correct permissions for Administrator', () => {
      const permissions = AuthService.getUserPermissions('Administrator');
      
      expect(permissions).toEqual({
        canCreateChangeRequests: true,
        canApproveChangeRequests: true,
        canManageServices: true,
        canManageUsers: true,
        canDeleteChangeRequests: true,
      });
    });

    it('should return correct permissions for Management', () => {
      const permissions = AuthService.getUserPermissions('Management');
      
      expect(permissions).toEqual({
        canCreateChangeRequests: true,
        canApproveChangeRequests: true,
        canManageServices: true,
        canManageUsers: false,
        canDeleteChangeRequests: false,
      });
    });

    it('should return correct permissions for Product Manager', () => {
      const permissions = AuthService.getUserPermissions('Product Manager');
      
      expect(permissions).toEqual({
        canCreateChangeRequests: true,
        canApproveChangeRequests: false,
        canManageServices: true,
        canManageUsers: false,
        canDeleteChangeRequests: false,
      });
    });

    it('should return correct permissions for Requestor', () => {
      const permissions = AuthService.getUserPermissions('Requestor');
      
      expect(permissions).toEqual({
        canCreateChangeRequests: true,
        canApproveChangeRequests: false,
        canManageServices: false,
        canManageUsers: false,
        canDeleteChangeRequests: false,
      });
    });
  });
});