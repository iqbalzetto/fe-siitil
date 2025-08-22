import { AuthUser } from '../types';
import { httpClient } from './httpClient';

export interface CreateUserRequest {
  username: string;
  email: string;
  full_name: string;
  role: string;
  password: string;
  is_active: boolean;
  position?: string;
  send_welcome_email?: boolean;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  full_name?: string;
  role?: string;
  password?: string;
  is_active?: boolean;
  position?: string;
}

export interface UserSearchParams {
  search?: string;
  role?: string;
  status?: 'active' | 'inactive' | 'all';
  page?: number;
  limit?: number;
}

export interface UserListResponse {
  users: AuthUser[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export class UserService {
  private static readonly BASE_URL = '/v1/users';

  /**
   * Get all users with optional filtering
   */
  static async getUsers(params: UserSearchParams = {}): Promise<UserListResponse> {
    try {
      // If we have search/filter parameters, use the search endpoint
      if (params.search || params.role || params.status) {
        const searchRequest = {
          query: params.search || undefined,
          role: params.role && params.role !== 'all' ? params.role : undefined,
          is_active: params.status === 'active' ? true : params.status === 'inactive' ? false : undefined,
          page: params.page || 1,
          limit: params.limit || 10,
        };

        const response = await httpClient.post<any>(`${this.BASE_URL}/search`, searchRequest);
        
        // Handle wrapped response
        const data = response.data.success ? response.data.data : response.data;
        
        return {
          users: data.users || [],
          total: data.total || 0,
          page: data.page || 1,
          limit: data.limit || 10,
          total_pages: data.total_pages || 1,
        };
      } else {
        // Get all users
        const response = await httpClient.get<any>(this.BASE_URL);
        
        // Handle wrapped response
        const users = response.data.success ? response.data.data : response.data;
        
        return {
          users: Array.isArray(users) ? users : [],
          total: Array.isArray(users) ? users.length : 0,
          page: 1,
          limit: Array.isArray(users) ? users.length : 0,
          total_pages: 1,
        };
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get a single user by ID
   */
  static async getUserById(id: number): Promise<AuthUser> {
    try {
      const response = await httpClient.get<any>(`${this.BASE_URL}/${id}`);
      
      // Handle wrapped response
      const data = response.data.success ? response.data.data : response.data;
      
      return data;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Create a new user
   */
  static async createUser(userData: CreateUserRequest): Promise<AuthUser> {
    try {
      const response = await httpClient.post<any>(this.BASE_URL, userData);
      
      // Handle wrapped response
      const data = response.data.success ? response.data.data : response.data;
      
      // Return the user data from the response
      return data.user || data;
    } catch (error) {
      console.error('Error creating user:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Update an existing user
   */
  static async updateUser(id: number, userData: UpdateUserRequest): Promise<AuthUser> {
    try {
      const response = await httpClient.put<any>(`${this.BASE_URL}/${id}`, userData);
      
      // Handle wrapped response
      const data = response.data.success ? response.data.data : response.data;
      
      // Return the user data from the response
      return data.user || data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Delete a user (soft delete - deactivate)
   */
  static async deleteUser(id: number): Promise<void> {
    try {
      await httpClient.delete(`${this.BASE_URL}/${id}`);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Activate/Deactivate a user
   */
  static async toggleUserStatus(id: number, isActive: boolean): Promise<AuthUser> {
    try {
      const response = await httpClient.put<any>(`${this.BASE_URL}/${id}/status`, {
        is_active: isActive,
      });
      
      // Handle wrapped response
      const data = response.data.success ? response.data.data : response.data;
      
      // Return the user data from the response
      return data.user || data;
    } catch (error) {
      console.error('Error toggling user status:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Reset user password
   */
  static async resetUserPassword(id: number, newPassword: string): Promise<void> {
    try {
      await httpClient.put(`${this.BASE_URL}/${id}/password`, {
        password: newPassword,
      });
    } catch (error) {
      console.error('Error resetting user password:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Send welcome email to user
   */
  static async sendWelcomeEmail(id: number): Promise<void> {
    try {
      await httpClient.post(`${this.BASE_URL}/${id}/welcome-email`);
    } catch (error) {
      console.error('Error sending welcome email:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get user activity/audit log
   */
  static async getUserActivity(id: number): Promise<any[]> {
    try {
      const response = await httpClient.get<any>(`${this.BASE_URL}/${id}/activity`);
      
      // Handle wrapped response
      const data = response.data.success ? response.data.data : response.data;
      
      return data;
    } catch (error) {
      console.error('Error fetching user activity:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Bulk operations
   */
  static async bulkUpdateUsers(userIds: number[], updates: Partial<UpdateUserRequest>): Promise<void> {
    try {
      await httpClient.put(`${this.BASE_URL}/bulk`, {
        user_ids: userIds,
        updates,
      });
    } catch (error) {
      console.error('Error bulk updating users:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Export users to CSV/Excel
   */
  static async exportUsers(format: 'csv' | 'excel' = 'csv', filters?: UserSearchParams): Promise<Blob> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('format', format);
      
      if (filters?.search) queryParams.append('search', filters.search);
      if (filters?.role && filters.role !== 'all') queryParams.append('role', filters.role);
      if (filters?.status && filters.status !== 'all') queryParams.append('status', filters.status);

      const response = await httpClient.get(`${this.BASE_URL}/export?${queryParams.toString()}`);
      
      // Return blob for file download
      return response.data as Blob;
    } catch (error) {
      console.error('Error exporting users:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Get user statistics
   */
  static async getUserStats(): Promise<{
    total: number;
    active: number;
    inactive: number;
    by_role: Record<string, number>;
    recent_logins: number;
  }> {
    try {
      const response = await httpClient.get<any>(`${this.BASE_URL}/stats`);
      
      // Handle wrapped response
      const data = response.data.success ? response.data.data : response.data;
      
      return data;
    } catch (error) {
      console.error('Error fetching user stats:', error);
      throw this.handleError(error);
    }
  }

  /**
   * Handle API errors and convert to user-friendly messages
   */
  private static handleError(error: any): Error {
    if (error.response?.data) {
      const errorData = error.response.data;
      
      // Handle validation errors
      if (error.response.status === 400 && errorData.errors) {
        const validationErrors = Object.values(errorData.errors).flat();
        return new Error(validationErrors.join(', '));
      }
      
      // Handle specific error messages
      if (errorData.message) {
        return new Error(errorData.message);
      }
      
      if (errorData.error) {
        return new Error(errorData.error);
      }
    }

    // Handle network errors
    if (error.code === 'NETWORK_ERROR') {
      return new Error('Unable to connect to the server. Please check your connection.');
    }

    // Handle timeout errors
    if (error.code === 'TIMEOUT') {
      return new Error('Request timeout. Please try again.');
    }

    // Default error message
    return new Error(error.message || 'An unexpected error occurred');
  }
}

export default UserService;