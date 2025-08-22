/**
 * API Configuration
 * Manages environment-based configuration for API endpoints and timeouts
 */

export interface ApiConfig {
  baseURL: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
}

export interface RetryConfig {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

/**
 * Get API configuration from environment variables
 */
export const getApiConfig = (): ApiConfig => {
  // Check if we should use proxy (for development)
  const useProxy = import.meta.env.VITE_USE_PROXY === 'true';
  const isDevelopment = import.meta.env.DEV;
  
  let baseURL: string;
  if (isDevelopment && useProxy) {
    // Use relative URLs in development with Vite proxy
    baseURL = '';
  } else {
    // Use direct API URL
    baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4001';
  }
  const timeout = parseInt(import.meta.env.VITE_API_TIMEOUT || '10000', 10);
  const retryAttempts = parseInt(import.meta.env.VITE_RETRY_ATTEMPTS || '3', 10);
  const retryDelay = parseInt(import.meta.env.VITE_RETRY_DELAY || '1000', 10);

  return {
    baseURL,
    timeout,
    retryAttempts,
    retryDelay,
  };
};

/**
 * Default retry configuration
 */
export const defaultRetryConfig: RetryConfig = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
};

/**
 * Validate API configuration
 */
export const validateApiConfig = (config: ApiConfig): void => {
  // Allow empty baseURL for proxy mode, but not null/undefined
  if (config.baseURL === null || config.baseURL === undefined) {
    throw new Error('API base URL is required');
  }

  if (config.timeout <= 0) {
    throw new Error('API timeout must be greater than 0');
  }

  if (config.retryAttempts < 0) {
    throw new Error('Retry attempts must be non-negative');
  }

  if (config.retryDelay < 0) {
    throw new Error('Retry delay must be non-negative');
  }
};