/**
 * API Error Handling
 * Defines error types and handling utilities for API operations
 */

export interface ApiError {
  type: 'network' | 'validation' | 'server' | 'timeout';
  message: string;
  statusCode?: number;
  details?: Record<string, string>;
}

export interface ErrorState {
  hasError: boolean;
  error: ApiError | null;
  retryCount: number;
}

/**
 * API Error Handler
 * Categorizes and formats errors from API calls
 */
export class ApiErrorHandler {
  /**
   * Handle and categorize API errors
   */
  static handleApiError(error: any): ApiError {
    // Network connectivity errors
    if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network Error')) {
      return {
        type: 'network',
        message: 'Unable to connect to server. Please check your internet connection.',
      };
    }

    // Timeout errors
    if (error.code === 'TIMEOUT' || error.message?.includes('timeout')) {
      return {
        type: 'timeout',
        message: 'Request timed out. Please try again.',
      };
    }

    // HTTP response errors
    if (error.response) {
      const { status, data } = error.response;

      // Client errors (4xx)
      if (status >= 400 && status < 500) {
        return {
          type: 'validation',
          message: data?.message || 'Invalid request. Please check your input.',
          statusCode: status,
          details: data?.errors || data?.details,
        };
      }

      // Server errors (5xx)
      if (status >= 500) {
        return {
          type: 'server',
          message: 'Server error occurred. Please try again later.',
          statusCode: status,
        };
      }
    }

    // Generic error fallback
    return {
      type: 'network',
      message: error.message || 'An unexpected error occurred. Please try again.',
    };
  }

  /**
   * Check if error is retryable
   */
  static isRetryableError(error: ApiError): boolean {
    return error.type === 'network' || error.type === 'timeout' || 
           (error.type === 'server' && error.statusCode !== 501);
  }

  /**
   * Get user-friendly error message
   */
  static getUserMessage(error: ApiError): string {
    switch (error.type) {
      case 'network':
        return 'Connection failed. Please check your internet connection and try again.';
      case 'timeout':
        return 'Request timed out. Please try again.';
      case 'validation':
        return error.message || 'Please check your input and try again.';
      case 'server':
        return 'Server error. Please try again later.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }
}

/**
 * Create initial error state
 */
export const createErrorState = (): ErrorState => ({
  hasError: false,
  error: null,
  retryCount: 0,
});

/**
 * Update error state with new error
 */
export const setErrorState = (error: ApiError, retryCount = 0): ErrorState => ({
  hasError: true,
  error,
  retryCount,
});

/**
 * Clear error state
 */
export const clearErrorState = (): ErrorState => ({
  hasError: false,
  error: null,
  retryCount: 0,
});