/**
 * HTTP Client
 * Provides HTTP client with error handling, retry logic, and request/response interceptors
 */

import { ApiConfig, RetryConfig, getApiConfig, validateApiConfig, defaultRetryConfig } from './config';
import { ApiError, ApiErrorHandler } from './errors';
import { RetryHandler } from './retry';

export interface RequestOptions {
  timeout?: number;
  retryConfig?: Partial<RetryConfig>;
  skipRetry?: boolean;
}

export interface HttpResponse<T = any> {
  data: T;
  status: number;
  statusText: string;
  headers: Record<string, string>;
}

/**
 * HTTP Client Class
 * Handles all HTTP operations with built-in error handling and retry logic
 */
export class HttpClient {
  private config: ApiConfig;
  private defaultHeaders: Record<string, string>;

  constructor(config?: Partial<ApiConfig>) {
    this.config = { ...getApiConfig(), ...config };
    validateApiConfig(this.config);
    
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  /**
   * GET request
   */
  async get<T = any>(
    endpoint: string, 
    options: RequestOptions = {}
  ): Promise<HttpResponse<T>> {
    return this.request<T>('GET', endpoint, undefined, options);
  }

  /**
   * POST request
   */
  async post<T = any>(
    endpoint: string, 
    data?: any, 
    options: RequestOptions = {}
  ): Promise<HttpResponse<T>> {
    return this.request<T>('POST', endpoint, data, options);
  }

  /**
   * PUT request
   */
  async put<T = any>(
    endpoint: string, 
    data?: any, 
    options: RequestOptions = {}
  ): Promise<HttpResponse<T>> {
    return this.request<T>('PUT', endpoint, data, options);
  }

  /**
   * DELETE request
   */
  async delete<T = any>(
    endpoint: string, 
    options: RequestOptions = {}
  ): Promise<HttpResponse<T>> {
    return this.request<T>('DELETE', endpoint, undefined, options);
  }

  /**
   * Core request method with retry logic
   */
  private async request<T>(
    method: string,
    endpoint: string,
    data?: any,
    options: RequestOptions = {}
  ): Promise<HttpResponse<T>> {
    const url = this.buildUrl(endpoint);
    const timeout = options.timeout || this.config.timeout;
    
    const requestOperation = () => this.executeRequest<T>(method, url, data, timeout);

    if (options.skipRetry) {
      return requestOperation();
    }

    const retryConfig: RetryConfig = {
      ...defaultRetryConfig,
      maxAttempts: this.config.retryAttempts,
      baseDelay: this.config.retryDelay,
      ...options.retryConfig,
    };

    try {
      return await RetryHandler.withRetry(requestOperation, retryConfig);
    } catch (error) {
      const apiError = ApiErrorHandler.handleApiError(error);
      throw apiError;
    }
  }

  /**
   * Execute the actual HTTP request
   */
  private async executeRequest<T>(
    method: string,
    url: string,
    data?: any,
    timeout: number = this.config.timeout
  ): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const requestInit: RequestInit = {
        method,
        headers: this.defaultHeaders,
        signal: controller.signal,
      };

      if (data && (method === 'POST' || method === 'PUT')) {
        requestInit.body = JSON.stringify(data);
      }

      const response = await fetch(url, requestInit);
      clearTimeout(timeoutId);

      // Handle HTTP error status codes
      if (!response.ok) {
        const errorData = await this.parseResponseData(response);
        throw {
          response: {
            status: response.status,
            statusText: response.statusText,
            data: errorData,
          },
        };
      }

      const responseData = await this.parseResponseData<T>(response);
      const headers = this.parseHeaders(response.headers);

      return {
        data: responseData,
        status: response.status,
        statusText: response.statusText,
        headers,
      };
    } catch (error: any) {
      clearTimeout(timeoutId);

      // Handle abort/timeout errors
      if (error.name === 'AbortError') {
        throw { code: 'TIMEOUT', message: 'Request timeout' };
      }

      // Handle network errors
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw { code: 'NETWORK_ERROR', message: 'Network Error' };
      }

      // Re-throw other errors
      throw error;
    }
  }

  /**
   * Parse response data with error handling
   */
  private async parseResponseData<T>(response: Response): Promise<T> {
    const contentType = response.headers.get('content-type');
    
    if (contentType?.includes('application/json')) {
      try {
        return await response.json();
      } catch (error) {
        throw new Error('Invalid JSON response');
      }
    }

    if (contentType?.includes('text/')) {
      return (await response.text()) as unknown as T;
    }

    // For binary data (like Excel files)
    if (contentType?.includes('application/') || contentType?.includes('octet-stream')) {
      return (await response.blob()) as unknown as T;
    }

    // Default to text
    return (await response.text()) as unknown as T;
  }

  /**
   * Parse response headers
   */
  private parseHeaders(headers: Headers): Record<string, string> {
    const headerObj: Record<string, string> = {};
    headers.forEach((value, key) => {
      headerObj[key] = value;
    });
    return headerObj;
  }

  /**
   * Build full URL from endpoint
   */
  private buildUrl(endpoint: string): string {
    const baseUrl = this.config.baseURL.replace(/\/$/, '');
    const cleanEndpoint = endpoint.replace(/^\//, '');
    return `${baseUrl}/${cleanEndpoint}`;
  }

  /**
   * Update default headers
   */
  setHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  /**
   * Remove header
   */
  removeHeader(key: string): void {
    delete this.defaultHeaders[key];
  }

  /**
   * Get current configuration
   */
  getConfig(): ApiConfig {
    return { ...this.config };
  }
}

/**
 * Default HTTP client instance
 */
export const httpClient = new HttpClient();