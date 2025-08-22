/**
 * Authentication Interceptor
 * Handles automatic token refresh and request retry logic
 */

import { AuthService } from './authService';
import { httpClient } from './httpClient';

export interface RequestConfig {
  url: string;
  method: string;
  data?: any;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  skipRetry?: boolean;
}

export interface InterceptorResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
}

export class AuthInterceptor {
  private static isRefreshing = false;
  private static failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (error: any) => void;
    config: RequestConfig;
  }> = [];

  /**
   * Initialize the auth interceptor
   */
  static initialize(): void {
    // Set up request interceptor to add auth headers
    this.setupRequestInterceptor();
    
    // Set up response interceptor to handle 401 errors
    this.setupResponseInterceptor();
  }

  /**
   * Set up request interceptor to automatically add auth headers
   */
  private static setupRequestInterceptor(): void {
    // Note: This is a conceptual implementation
    // In a real implementation, you'd integrate this with your HTTP client
    console.log('Auth interceptor initialized for requests');
  }

  /**
   * Set up response interceptor to handle authentication errors
   */
  private static setupResponseInterceptor(): void {
    // Note: This is a conceptual implementation
    // In a real implementation, you'd integrate this with your HTTP client
    console.log('Auth interceptor initialized for responses');
  }

  /**
   * Handle request before sending
   */
  static async handleRequest(config: RequestConfig): Promise<RequestConfig> {
    // Skip auth for certain endpoints
    if (config.skipAuth || this.isAuthEndpoint(config.url)) {
      return config;
    }

    // Add authorization header if user is authenticated
    if (AuthService.isAuthenticated()) {
      const token = AuthService.getAccessToken();
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
    }

    return config;
  }

  /**
   * Handle response and retry with refreshed token if needed
   */
  static async handleResponse<T>(
    response: InterceptorResponse<T>,
    originalConfig: RequestConfig
  ): Promise<InterceptorResponse<T>> {
    // If response is successful, return as is
    if (response.status < 400) {
      return response;
    }

    // Handle 401 Unauthorized errors
    if (response.status === 401 && !originalConfig.skipRetry) {
      return this.handle401Error(response, originalConfig);
    }

    // For other errors, just return the response
    return response;
  }

  /**
   * Handle 401 Unauthorized errors with token refresh
   */
  private static async handle401Error<T>(
    response: InterceptorResponse<T>,
    originalConfig: RequestConfig
  ): Promise<InterceptorResponse<T>> {
    // Skip retry for auth endpoints to avoid infinite loops
    if (this.isAuthEndpoint(originalConfig.url)) {
      return response;
    }

    // If we're already refreshing, queue this request
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.failedQueue.push({
          resolve,
          reject,
          config: originalConfig,
        });
      });
    }

    // Start refresh process
    this.isRefreshing = true;

    try {
      // Attempt to refresh the token
      await AuthService.refreshToken();

      // Process queued requests
      this.processQueue(null);

      // Retry the original request with new token
      return this.retryRequest(originalConfig);
    } catch (refreshError) {
      // Refresh failed, process queue with error
      this.processQueue(refreshError);

      // Clear stored data and redirect to login
      AuthService.clearStoredData();
      
      // Trigger logout (this should be handled by the auth context)
      window.dispatchEvent(new CustomEvent('auth:logout'));

      throw refreshError;
    } finally {
      this.isRefreshing = false;
    }
  }

  /**
   * Process the queue of failed requests
   */
  private static processQueue(error: any): void {
    this.failedQueue.forEach(({ resolve, reject, config }) => {
      if (error) {
        reject(error);
      } else {
        resolve(this.retryRequest(config));
      }
    });

    this.failedQueue = [];
  }

  /**
   * Retry a request with updated auth headers
   */
  private static async retryRequest<T>(config: RequestConfig): Promise<InterceptorResponse<T>> {
    // Update the config with new auth headers
    const updatedConfig = await this.handleRequest(config);

    // Make the request using the HTTP client
    try {
      let response;
      
      switch (updatedConfig.method.toUpperCase()) {
        case 'GET':
          response = await httpClient.get(updatedConfig.url);
          break;
        case 'POST':
          response = await httpClient.post(updatedConfig.url, updatedConfig.data);
          break;
        case 'PUT':
          response = await httpClient.put(updatedConfig.url, updatedConfig.data);
          break;
        case 'DELETE':
          response = await httpClient.delete(updatedConfig.url);
          break;
        default:
          throw new Error(`Unsupported method: ${updatedConfig.method}`);
      }

      return response;
    } catch (error: any) {
      // Convert error to response format
      if (error.response) {
        return error.response;
      }
      
      throw error;
    }
  }

  /**
   * Check if URL is an authentication endpoint
   */
  private static isAuthEndpoint(url: string): boolean {
    const authEndpoints = [
      '/v1/auth/login',
      '/v1/auth/logout',
      '/v1/auth/refresh',
    ];

    return authEndpoints.some(endpoint => url.includes(endpoint));
  }

  /**
   * Create a wrapper for HTTP requests with auth handling
   */
  static async request<T>(config: RequestConfig): Promise<InterceptorResponse<T>> {
    try {
      // Handle request (add auth headers)
      const requestConfig = await this.handleRequest(config);

      // Make the request
      let response;
      
      switch (requestConfig.method.toUpperCase()) {
        case 'GET':
          response = await httpClient.get<T>(requestConfig.url);
          break;
        case 'POST':
          response = await httpClient.post<T>(requestConfig.url, requestConfig.data);
          break;
        case 'PUT':
          response = await httpClient.put<T>(requestConfig.url, requestConfig.data);
          break;
        case 'DELETE':
          response = await httpClient.delete<T>(requestConfig.url);
          break;
        default:
          throw new Error(`Unsupported method: ${requestConfig.method}`);
      }

      // Handle response (check for auth errors)
      return await this.handleResponse(response, requestConfig);
    } catch (error: any) {
      // If it's a 401 error, try to handle it
      if (error.response?.status === 401) {
        return await this.handle401Error(error.response, config);
      }
      
      throw error;
    }
  }

  /**
   * Cleanup method to clear any pending requests
   */
  static cleanup(): void {
    this.isRefreshing = false;
    this.failedQueue = [];
  }
}