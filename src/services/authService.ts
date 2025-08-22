import { LoginRequest, LoginResponse, AuthUser, AuthError } from '../types';
import { httpClient } from './httpClient';
import { TokenStorage, TokenData } from './tokenStorage';

export class AuthService {
  private static readonly TOKEN_KEY = 'siitil_access_token';
  private static readonly REFRESH_TOKEN_KEY = 'siitil_refresh_token';
  private static readonly USER_KEY = 'siitil_user';
  
  // Configuration for token storage
  private static readonly USE_ENCRYPTION = false; // Set to true for production
  private static tokenRefreshPromise: Promise<LoginResponse> | null = null;

  /**
   * Initialize authentication - set up interceptors and restore session
   */
  static initialize(): void {
    const token = this.getAccessToken();
    if (token && this.isAuthenticated()) {
      this.setAuthorizationHeader(token);
    }
  }

  /**
   * Set authorization header for HTTP client
   */
  private static setAuthorizationHeader(token: string): void {
    httpClient.setHeader('Authorization', `Bearer ${token}`);
  }

  /**
   * Remove authorization header
   */
  private static removeAuthorizationHeader(): void {
    httpClient.removeHeader('Authorization');
  }

  /**
   * Login user with credentials
   */
  static async login(credentials: LoginRequest): Promise<LoginResponse> {
    try {
      const response = await httpClient.post<any>('/v1/auth/login', credentials);
      
      // Backend returns wrapped response: { success: true, data: LoginResponse }
      const wrappedData = response.data;
      
      // Extract the actual login data from the wrapped response
      const loginData: LoginResponse = wrappedData.success ? wrappedData.data : wrappedData;
      
      // Validate the response structure
      if (!loginData.access_token || !loginData.user) {
        console.error('Invalid login response structure:', loginData);
        throw new Error('Login response missing required data');
      }
      
      // Calculate expiration time
      const expiresAt = Date.now() + (loginData.expires_in * 1000);
      
      // Store tokens using the new secure storage
      // Always use persistent storage for cross-tab compatibility
      const tokenData: TokenData = {
        accessToken: loginData.access_token,
        refreshToken: loginData.refresh_token,
        user: loginData.user,
        expiresAt,
      };
      
      TokenStorage.storeTokens(tokenData, {
        encrypt: this.USE_ENCRYPTION,
        persistent: true, // Always use localStorage for cross-tab compatibility
      });

      // Set authorization header for future requests
      this.setAuthorizationHeader(loginData.access_token);

      return loginData;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Logout user and clear stored data
   */
  static async logout(): Promise<void> {
    try {
      const token = this.getAccessToken();
      if (token) {
        await httpClient.post('/v1/auth/logout', {});
      }
    } catch (error) {
      console.warn('Logout request failed:', error);
    } finally {
      this.removeAuthorizationHeader();
      this.clearStoredData();
    }
  }

  /**
   * Refresh access token with deduplication
   */
  static async refreshToken(): Promise<LoginResponse> {
    // If a refresh is already in progress, return the same promise
    if (this.tokenRefreshPromise) {
      return this.tokenRefreshPromise;
    }

    this.tokenRefreshPromise = this.performTokenRefresh();
    
    try {
      const result = await this.tokenRefreshPromise;
      return result;
    } finally {
      this.tokenRefreshPromise = null;
    }
  }

  /**
   * Perform the actual token refresh
   */
  private static async performTokenRefresh(): Promise<LoginResponse> {
    try {
      const refreshToken = TokenStorage.getRefreshToken(this.USE_ENCRYPTION);
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await httpClient.post<any>('/v1/auth/refresh', {
        refresh_token: refreshToken
      });
      
      // Backend returns wrapped response: { success: true, data: LoginResponse }
      const wrappedData = response.data;
      const refreshData: LoginResponse = wrappedData.success ? wrappedData.data : wrappedData;

      // Calculate new expiration time
      const expiresAt = Date.now() + (refreshData.expires_in * 1000);

      // Update stored tokens
      TokenStorage.updateTokens(
        refreshData.access_token,
        refreshData.refresh_token,
        expiresAt,
        this.USE_ENCRYPTION
      );

      // Update user data if provided
      if (refreshData.user) {
        const currentTokens = TokenStorage.getTokens(this.USE_ENCRYPTION);
        if (currentTokens) {
          const tokenData: TokenData = {
            ...currentTokens,
            user: refreshData.user,
            expiresAt,
          };
          
          TokenStorage.storeTokens(tokenData, {
            encrypt: this.USE_ENCRYPTION,
            persistent: TokenStorage.getStorageInfo().storageType === 'localStorage',
          });
        }
      }

      // Update authorization header
      this.setAuthorizationHeader(refreshData.access_token);

      return refreshData;
    } catch (error: any) {
      this.removeAuthorizationHeader();
      TokenStorage.clearTokens();
      throw this.handleAuthError(error);
    }
  }

  /**
   * Get current user information
   */
  static async getCurrentUser(): Promise<AuthUser> {
    try {
      const response = await httpClient.get<any>('/v1/auth/me');
      
      // Backend returns wrapped response: { success: true, data: AuthUser }
      const wrappedData = response.data;
      const userData: AuthUser = wrappedData.success ? wrappedData.data : wrappedData;
      
      // Update stored user data
      const currentTokens = TokenStorage.getTokens(this.USE_ENCRYPTION);
      if (currentTokens) {
        const tokenData: TokenData = {
          ...currentTokens,
          user: userData,
        };
        
        TokenStorage.storeTokens(tokenData, {
          encrypt: this.USE_ENCRYPTION,
          persistent: TokenStorage.getStorageInfo().storageType === 'localStorage',
        });
      }
      
      return userData;
    } catch (error: any) {
      throw this.handleAuthError(error);
    }
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    // First check if we have tokens stored
    if (!TokenStorage.hasTokens()) {
      return false;
    }

    // Check if tokens are expired using our storage system
    if (TokenStorage.areTokensExpired()) {
      return false;
    }

    // Additional JWT validation
    const token = TokenStorage.getAccessToken(this.USE_ENCRYPTION);
    if (!token) return false;

    try {
      // Basic token validation (check if it's not expired)
      const payload = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Math.floor(Date.now() / 1000);
      return payload.exp > currentTime;
    } catch {
      return false;
    }
  }

  /**
   * Check if token will expire soon (within 5 minutes)
   */
  static isTokenExpiringSoon(minutes: number = 5): boolean {
    // Use the TokenStorage method for consistency
    return TokenStorage.willExpireSoon(minutes);
  }

  /**
   * Get token expiration time
   */
  static getTokenExpiration(): Date | null {
    const storageInfo = TokenStorage.getStorageInfo();
    return storageInfo.expiresAt;
  }

  /**
   * Get stored access token
   */
  static getAccessToken(): string | null {
    return TokenStorage.getAccessToken(this.USE_ENCRYPTION);
  }

  /**
   * Get stored refresh token
   */
  static getRefreshToken(): string | null {
    return TokenStorage.getRefreshToken(this.USE_ENCRYPTION);
  }

  /**
   * Get stored user data
   */
  static getStoredUser(): AuthUser | null {
    return TokenStorage.getUser(this.USE_ENCRYPTION);
  }

  /**
   * Clear all stored authentication data
   */
  static clearStoredData(): void {
    TokenStorage.clearTokens();
    this.removeAuthorizationHeader();
  }

  /**
   * Get storage information for debugging
   */
  static getStorageInfo() {
    return TokenStorage.getStorageInfo();
  }

  /**
   * Handle authentication errors and convert them to AuthError format
   */
  private static handleAuthError(error: any): AuthError {
    if (error.response?.data) {
      return {
        error: error.response.data.error || 'Authentication failed',
        message: error.response.data.message,
        code: error.response.status?.toString()
      };
    }

    if (error.code === 'NETWORK_ERROR') {
      return {
        error: 'Network Error',
        message: 'Unable to connect to the server. Please check your connection.',
        code: 'NETWORK_ERROR'
      };
    }

    return {
      error: 'Authentication Failed',
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR'
    };
  }

  /**
   * Get user role permissions
   */
  static getUserPermissions(role: string): {
    canCreateChangeRequests: boolean;
    canApproveChangeRequests: boolean;
    canManageServices: boolean;
    canManageUsers: boolean;
    canDeleteChangeRequests: boolean;
  } {
    switch (role) {
      case 'Administrator':
        return {
          canCreateChangeRequests: true,
          canApproveChangeRequests: true,
          canManageServices: true,
          canManageUsers: true,
          canDeleteChangeRequests: true
        };
      case 'Management':
        return {
          canCreateChangeRequests: true,
          canApproveChangeRequests: true,
          canManageServices: true,
          canManageUsers: false,
          canDeleteChangeRequests: false
        };
      case 'Product Manager':
        return {
          canCreateChangeRequests: true,
          canApproveChangeRequests: false,
          canManageServices: true,
          canManageUsers: false,
          canDeleteChangeRequests: false
        };
      case 'Requestor':
      default:
        return {
          canCreateChangeRequests: true,
          canApproveChangeRequests: false,
          canManageServices: false,
          canManageUsers: false,
          canDeleteChangeRequests: false
        };
    }
  }
}
