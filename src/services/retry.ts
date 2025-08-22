/**
 * Retry Handler
 * Implements exponential backoff retry logic for API operations
 */

import { RetryConfig } from './config';
import { ApiError, ApiErrorHandler } from './errors';

/**
 * Retry Handler Class
 * Provides retry functionality with exponential backoff
 */
export class RetryHandler {
  /**
   * Execute operation with retry logic
   */
  static async withRetry<T>(
    operation: () => Promise<T>,
    config: RetryConfig
  ): Promise<T> {
    let lastError: any;
    let delay = config.baseDelay;

    for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        // Don't retry on the last attempt
        if (attempt === config.maxAttempts) {
          break;
        }

        // Check if error is retryable
        const apiError = ApiErrorHandler.handleApiError(error);
        if (!ApiErrorHandler.isRetryableError(apiError)) {
          break;
        }

        // Wait before retrying with exponential backoff
        await this.delay(Math.min(delay, config.maxDelay));
        delay *= config.backoffMultiplier;
      }
    }

    // All retries failed, throw the last error
    throw lastError;
  }

  /**
   * Simple retry for operations that don't need exponential backoff
   */
  static async simpleRetry<T>(
    operation: () => Promise<T>,
    maxAttempts: number = 3,
    delayMs: number = 1000
  ): Promise<T> {
    let lastError: any;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        
        if (attempt === maxAttempts) {
          break;
        }

        const apiError = ApiErrorHandler.handleApiError(error);
        if (!ApiErrorHandler.isRetryableError(apiError)) {
          break;
        }

        await this.delay(delayMs);
      }
    }

    throw lastError;
  }

  /**
   * Delay utility function
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Calculate next delay with jitter to avoid thundering herd
   */
  static calculateDelayWithJitter(baseDelay: number, attempt: number, maxDelay: number): number {
    const exponentialDelay = baseDelay * Math.pow(2, attempt - 1);
    const jitter = Math.random() * 0.1 * exponentialDelay; // 10% jitter
    return Math.min(exponentialDelay + jitter, maxDelay);
  }
}