/**
 * Validation utilities for API requests
 * Provides validation and sanitization for search and filtering parameters
 */

import { ServiceSearchRequest } from '../types';

/**
 * Validation error interface
 */
export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

/**
 * Search parameter validation utilities
 */
export class SearchValidation {
  /**
   * Validate search criteria
   */
  static validateSearchCriteria(criteria: ServiceSearchRequest): ValidationResult {
    const errors: ValidationError[] = [];

    // Validate query length
    if (criteria.query !== undefined) {
      if (typeof criteria.query !== 'string') {
        errors.push({ field: 'query', message: 'Query must be a string' });
      } else if (criteria.query.length > 255) {
        errors.push({ field: 'query', message: 'Query must be less than 255 characters' });
      } else if (criteria.query.trim().length === 0 && criteria.query.length > 0) {
        errors.push({ field: 'query', message: 'Query cannot be empty or only whitespace' });
      }
    }

    // Validate category
    if (criteria.category !== undefined) {
      if (typeof criteria.category !== 'string') {
        errors.push({ field: 'category', message: 'Category must be a string' });
      } else if (criteria.category.length > 100) {
        errors.push({ field: 'category', message: 'Category must be less than 100 characters' });
      }
    }

    // Validate status
    if (criteria.status !== undefined) {
      if (typeof criteria.status !== 'string') {
        errors.push({ field: 'status', message: 'Status must be a string' });
      } else if (!['Active', 'Inactive'].includes(criteria.status)) {
        errors.push({ field: 'status', message: 'Status must be either "Active" or "Inactive"' });
      }
    }

    // Validate service_owner
    if (criteria.service_owner !== undefined) {
      if (typeof criteria.service_owner !== 'string') {
        errors.push({ field: 'service_owner', message: 'Service owner must be a string' });
      } else if (criteria.service_owner.length > 100) {
        errors.push({ field: 'service_owner', message: 'Service owner must be less than 100 characters' });
      }
    }

    // Validate organization
    if (criteria.organization !== undefined) {
      if (typeof criteria.organization !== 'string') {
        errors.push({ field: 'organization', message: 'Organization must be a string' });
      } else if (criteria.organization.length > 100) {
        errors.push({ field: 'organization', message: 'Organization must be less than 100 characters' });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Sanitize search criteria
   */
  static sanitizeSearchCriteria(criteria: ServiceSearchRequest): ServiceSearchRequest {
    const sanitized: ServiceSearchRequest = {};

    // Sanitize query
    if (criteria.query !== undefined && typeof criteria.query === 'string') {
      const trimmed = criteria.query.trim();
      if (trimmed.length > 0) {
        sanitized.query = trimmed;
      }
    }

    // Sanitize category
    if (criteria.category !== undefined && typeof criteria.category === 'string') {
      const trimmed = criteria.category.trim();
      if (trimmed.length > 0) {
        sanitized.category = trimmed;
      }
    }

    // Sanitize status
    if (criteria.status !== undefined && typeof criteria.status === 'string') {
      const trimmed = criteria.status.trim();
      if (['Active', 'Inactive'].includes(trimmed)) {
        sanitized.status = trimmed;
      }
    }

    // Sanitize service_owner
    if (criteria.service_owner !== undefined && typeof criteria.service_owner === 'string') {
      const trimmed = criteria.service_owner.trim();
      if (trimmed.length > 0) {
        sanitized.service_owner = trimmed;
      }
    }

    // Sanitize organization
    if (criteria.organization !== undefined && typeof criteria.organization === 'string') {
      const trimmed = criteria.organization.trim();
      if (trimmed.length > 0) {
        sanitized.organization = trimmed;
      }
    }

    return sanitized;
  }
}

/**
 * Parameter validation utilities
 */
export class ParameterValidation {
  /**
   * Validate category parameter
   */
  static validateCategory(category: string): ValidationResult {
    const errors: ValidationError[] = [];

    if (typeof category !== 'string') {
      errors.push({ field: 'category', message: 'Category must be a string' });
    } else if (category.trim().length === 0) {
      errors.push({ field: 'category', message: 'Category cannot be empty' });
    } else if (category.length > 100) {
      errors.push({ field: 'category', message: 'Category must be less than 100 characters' });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate service code parameter
   */
  static validateServiceCode(code: string): ValidationResult {
    const errors: ValidationError[] = [];

    if (typeof code !== 'string') {
      errors.push({ field: 'code', message: 'Service code must be a string' });
    } else {
      const trimmedCode = code.trim();
      if (trimmedCode.length === 0) {
        errors.push({ field: 'code', message: 'Service code cannot be empty' });
      } else if (trimmedCode.length > 50) {
        errors.push({ field: 'code', message: 'Service code must be less than 50 characters' });
      } else if (!/^[A-Z0-9_-]+$/i.test(trimmedCode)) {
        errors.push({ field: 'code', message: 'Service code can only contain letters, numbers, underscores, and hyphens' });
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Sanitize category parameter
   */
  static sanitizeCategory(category: string): string {
    if (typeof category !== 'string') {
      return '';
    }
    return category.trim();
  }

  /**
   * Sanitize service code parameter
   */
  static sanitizeServiceCode(code: string): string {
    if (typeof code !== 'string') {
      return '';
    }
    return code.trim().toUpperCase();
  }
}