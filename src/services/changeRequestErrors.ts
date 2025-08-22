/**
 * Change Request Error Handling
 * Specific error types and handlers for change request operations
 */

export interface ChangeRequestApiError {
  type: 'network' | 'validation' | 'server' | 'timeout' | 'permission' | 'not_found';
  message: string;
  statusCode?: number;
  details?: Record<string, string>;
  field?: string;
  context?: string;
}

export interface ChangeRequestErrorState {
  hasError: boolean;
  error: ChangeRequestApiError | null;
  retryCount: number;
}

export class ChangeRequestErrorHandler {
  /**
   * Handle API errors with context-specific messaging
   */
  static handleApiError(error: any, context: 'create' | 'update' | 'approve' | 'delete' | 'fetch' | 'search'): ChangeRequestApiError {
    // Permission errors
    if (error.response?.status === 403) {
      return {
        type: 'permission',
        message: this.getPermissionMessage(context),
        statusCode: 403,
        context
      };
    }

    // Not found errors
    if (error.response?.status === 404) {
      return {
        type: 'not_found',
        message: this.getNotFoundMessage(context),
        statusCode: 404,
        context
      };
    }

    // Validation errors
    if (error.response?.status === 422) {
      const details = error.response.data?.errors;
      return {
        type: 'validation',
        message: this.getValidationMessage(context),
        statusCode: 422,
        details,
        context
      };
    }

    // Server errors
    if (error.response?.status >= 500) {
      return {
        type: 'server',
        message: this.getServerErrorMessage(context),
        statusCode: error.response.status,
        context
      };
    }

    // Network errors
    if (error.code === 'NETWORK_ERROR') {
      return {
        type: 'network',
        message: 'Unable to connect to the server. Please check your internet connection.',
        context
      };
    }

    // Timeout errors
    if (error.code === 'TIMEOUT') {
      return {
        type: 'timeout',
        message: 'The request took too long to complete. Please try again.',
        context
      };
    }

    // Generic error
    return {
      type: 'server',
      message: error.message || 'An unexpected error occurred',
      context
    };
  }

  /**
   * Get permission error message based on context
   */
  private static getPermissionMessage(context: string): string {
    switch (context) {
      case 'create':
        return 'You do not have permission to create change requests';
      case 'update':
        return 'You do not have permission to update this change request';
      case 'approve':
        return 'You do not have permission to approve change requests';
      case 'delete':
        return 'You do not have permission to delete this change request';
      default:
        return 'You do not have permission to perform this action';
    }
  }

  /**
   * Get not found error message based on context
   */
  private static getNotFoundMessage(context: string): string {
    switch (context) {
      case 'fetch':
        return 'The requested change request was not found';
      case 'update':
        return 'Cannot update: change request not found';
      case 'approve':
        return 'Cannot approve: change request not found';
      case 'delete':
        return 'Cannot delete: change request not found';
      default:
        return 'The requested resource was not found';
    }
  }

  /**
   * Get validation error message based on context
   */
  private static getValidationMessage(context: string): string {
    switch (context) {
      case 'create':
        return 'Please check the form data and correct any validation errors';
      case 'update':
        return 'Please check the updated data and correct any validation errors';
      case 'approve':
        return 'Please provide valid approval information';
      default:
        return 'Please check the provided data and correct any errors';
    }
  }

  /**
   * Get server error message based on context
   */
  private static getServerErrorMessage(context: string): string {
    switch (context) {
      case 'create':
        return 'Failed to create change request due to a server error. Please try again.';
      case 'update':
        return 'Failed to update change request due to a server error. Please try again.';
      case 'approve':
        return 'Failed to approve change request due to a server error. Please try again.';
      case 'delete':
        return 'Failed to delete change request due to a server error. Please try again.';
      case 'fetch':
        return 'Failed to load change request data due to a server error. Please try again.';
      case 'search':
        return 'Failed to search change requests due to a server error. Please try again.';
      default:
        return 'A server error occurred. Please try again.';
    }
  }

  /**
   * Check if error is retryable
   */
  static isRetryableError(error: ChangeRequestApiError): boolean {
    return error.type === 'network' || error.type === 'timeout' || 
           (error.type === 'server' && (error.statusCode || 500) >= 500);
  }

  /**
   * Get user-friendly error message for display
   */
  static getUserFriendlyMessage(error: ChangeRequestApiError): string {
    if (error.details) {
      // For validation errors, show field-specific messages
      const fieldErrors = Object.entries(error.details)
        .map(([field, message]) => `${field}: ${message}`)
        .join(', ');
      return `${error.message} (${fieldErrors})`;
    }
    
    return error.message;
  }

  /**
   * Create initial error state
   */
  static createInitialErrorState(): ChangeRequestErrorState {
    return {
      hasError: false,
      error: null,
      retryCount: 0
    };
  }

  /**
   * Update error state with new error
   */
  static updateErrorState(
    currentState: ChangeRequestErrorState, 
    error: ChangeRequestApiError
  ): ChangeRequestErrorState {
    return {
      hasError: true,
      error,
      retryCount: currentState.retryCount + 1
    };
  }

  /**
   * Clear error state
   */
  static clearErrorState(): ChangeRequestErrorState {
    return {
      hasError: false,
      error: null,
      retryCount: 0
    };
  }
}