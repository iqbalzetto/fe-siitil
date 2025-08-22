/**
 * Validation utilities unit tests
 * Tests for search criteria and parameter validation
 */

import { describe, it, expect } from 'vitest';
import { SearchValidation, ParameterValidation } from '../validation';
import { ServiceSearchRequest } from '../../types';

describe('SearchValidation', () => {
  describe('validateSearchCriteria', () => {
    it('should validate valid search criteria', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        query: 'test service',
        category: 'Test Category',
        status: 'Active',
        service_owner: 'Test Owner',
        organization: 'Test Org',
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate empty search criteria', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {};

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject non-string query', () => {
      // Arrange
      const criteria = {
        query: 123,
      } as any;

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('query');
      expect(result.errors[0].message).toBe('Query must be a string');
    });

    it('should reject query that is too long', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        query: 'a'.repeat(256),
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('query');
      expect(result.errors[0].message).toBe('Query must be less than 255 characters');
    });

    it('should reject query with only whitespace', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        query: '   ',
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('query');
      expect(result.errors[0].message).toBe('Query cannot be empty or only whitespace');
    });

    it('should reject non-string category', () => {
      // Arrange
      const criteria = {
        category: 123,
      } as any;

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('category');
      expect(result.errors[0].message).toBe('Category must be a string');
    });

    it('should reject category that is too long', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        category: 'a'.repeat(101),
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('category');
      expect(result.errors[0].message).toBe('Category must be less than 100 characters');
    });

    it('should reject invalid status', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        status: 'Invalid Status',
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('status');
      expect(result.errors[0].message).toBe('Status must be either "Active" or "Inactive"');
    });

    it('should accept valid status values', () => {
      // Arrange
      const activeStatus: ServiceSearchRequest = { status: 'Active' };
      const inactiveStatus: ServiceSearchRequest = { status: 'Inactive' };

      // Act
      const activeResult = SearchValidation.validateSearchCriteria(activeStatus);
      const inactiveResult = SearchValidation.validateSearchCriteria(inactiveStatus);

      // Assert
      expect(activeResult.isValid).toBe(true);
      expect(inactiveResult.isValid).toBe(true);
    });

    it('should reject service_owner that is too long', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        service_owner: 'a'.repeat(101),
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('service_owner');
      expect(result.errors[0].message).toBe('Service owner must be less than 100 characters');
    });

    it('should reject organization that is too long', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        organization: 'a'.repeat(101),
      };

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('organization');
      expect(result.errors[0].message).toBe('Organization must be less than 100 characters');
    });

    it('should collect multiple validation errors', () => {
      // Arrange
      const criteria = {
        query: 123,
        category: 'a'.repeat(101),
        status: 'Invalid',
      } as any;

      // Act
      const result = SearchValidation.validateSearchCriteria(criteria);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(3);
      expect(result.errors.map(e => e.field)).toContain('query');
      expect(result.errors.map(e => e.field)).toContain('category');
      expect(result.errors.map(e => e.field)).toContain('status');
    });
  });

  describe('sanitizeSearchCriteria', () => {
    it('should sanitize valid search criteria', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        query: '  test service  ',
        category: '  Test Category  ',
        status: 'Active',
        service_owner: '  Test Owner  ',
        organization: '  Test Org  ',
      };

      // Act
      const result = SearchValidation.sanitizeSearchCriteria(criteria);

      // Assert
      expect(result.query).toBe('test service');
      expect(result.category).toBe('Test Category');
      expect(result.status).toBe('Active');
      expect(result.service_owner).toBe('Test Owner');
      expect(result.organization).toBe('Test Org');
    });

    it('should remove empty fields after trimming', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        query: '   ',
        category: 'Valid Category',
        status: 'Active',
        service_owner: '',
        organization: '  ',
      };

      // Act
      const result = SearchValidation.sanitizeSearchCriteria(criteria);

      // Assert
      expect(result.query).toBeUndefined();
      expect(result.category).toBe('Valid Category');
      expect(result.status).toBe('Active');
      expect(result.service_owner).toBeUndefined();
      expect(result.organization).toBeUndefined();
    });

    it('should handle non-string values', () => {
      // Arrange
      const criteria = {
        query: 123,
        category: null,
        status: 'Active',
        service_owner: undefined,
        organization: {},
      } as any;

      // Act
      const result = SearchValidation.sanitizeSearchCriteria(criteria);

      // Assert
      expect(result.query).toBeUndefined();
      expect(result.category).toBeUndefined();
      expect(result.status).toBe('Active');
      expect(result.service_owner).toBeUndefined();
      expect(result.organization).toBeUndefined();
    });

    it('should filter out invalid status values', () => {
      // Arrange
      const criteria: ServiceSearchRequest = {
        status: 'Invalid Status',
      };

      // Act
      const result = SearchValidation.sanitizeSearchCriteria(criteria);

      // Assert
      expect(result.status).toBeUndefined();
    });

    it('should return empty object for all invalid criteria', () => {
      // Arrange
      const criteria = {
        query: 123,
        category: null,
        status: 'Invalid',
        service_owner: undefined,
        organization: {},
      } as any;

      // Act
      const result = SearchValidation.sanitizeSearchCriteria(criteria);

      // Assert
      expect(Object.keys(result)).toHaveLength(0);
    });
  });
});

describe('ParameterValidation', () => {
  describe('validateCategory', () => {
    it('should validate valid category', () => {
      // Arrange
      const category = 'Test Category';

      // Act
      const result = ParameterValidation.validateCategory(category);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject non-string category', () => {
      // Arrange
      const category = 123 as any;

      // Act
      const result = ParameterValidation.validateCategory(category);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('category');
      expect(result.errors[0].message).toBe('Category must be a string');
    });

    it('should reject empty category', () => {
      // Arrange
      const category = '   ';

      // Act
      const result = ParameterValidation.validateCategory(category);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('category');
      expect(result.errors[0].message).toBe('Category cannot be empty');
    });

    it('should reject category that is too long', () => {
      // Arrange
      const category = 'a'.repeat(101);

      // Act
      const result = ParameterValidation.validateCategory(category);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('category');
      expect(result.errors[0].message).toBe('Category must be less than 100 characters');
    });
  });

  describe('validateServiceCode', () => {
    it('should validate valid service code', () => {
      // Arrange
      const code = 'TEST001';

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate service code with hyphens and underscores', () => {
      // Arrange
      const code = 'TEST-001_A';

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject non-string service code', () => {
      // Arrange
      const code = 123 as any;

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('code');
      expect(result.errors[0].message).toBe('Service code must be a string');
    });

    it('should reject empty service code', () => {
      // Arrange
      const code = '   ';

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('code');
      expect(result.errors[0].message).toBe('Service code cannot be empty');
    });

    it('should reject service code that is too long', () => {
      // Arrange
      const code = 'A'.repeat(51);

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('code');
      expect(result.errors[0].message).toBe('Service code must be less than 50 characters');
    });

    it('should reject service code with invalid characters', () => {
      // Arrange
      const code = 'TEST@001';

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('code');
      expect(result.errors[0].message).toBe('Service code can only contain letters, numbers, underscores, and hyphens');
    });

    it('should reject service code with spaces', () => {
      // Arrange
      const code = 'TEST 001';

      // Act
      const result = ParameterValidation.validateServiceCode(code);

      // Assert
      expect(result.isValid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].field).toBe('code');
      expect(result.errors[0].message).toBe('Service code can only contain letters, numbers, underscores, and hyphens');
    });
  });

  describe('sanitizeCategory', () => {
    it('should trim category whitespace', () => {
      // Arrange
      const category = '  Test Category  ';

      // Act
      const result = ParameterValidation.sanitizeCategory(category);

      // Assert
      expect(result).toBe('Test Category');
    });

    it('should return empty string for non-string input', () => {
      // Arrange
      const category = 123 as any;

      // Act
      const result = ParameterValidation.sanitizeCategory(category);

      // Assert
      expect(result).toBe('');
    });

    it('should handle null and undefined', () => {
      // Arrange & Act
      const nullResult = ParameterValidation.sanitizeCategory(null as any);
      const undefinedResult = ParameterValidation.sanitizeCategory(undefined as any);

      // Assert
      expect(nullResult).toBe('');
      expect(undefinedResult).toBe('');
    });
  });

  describe('sanitizeServiceCode', () => {
    it('should trim and uppercase service code', () => {
      // Arrange
      const code = '  test001  ';

      // Act
      const result = ParameterValidation.sanitizeServiceCode(code);

      // Assert
      expect(result).toBe('TEST001');
    });

    it('should return empty string for non-string input', () => {
      // Arrange
      const code = 123 as any;

      // Act
      const result = ParameterValidation.sanitizeServiceCode(code);

      // Assert
      expect(result).toBe('');
    });

    it('should handle null and undefined', () => {
      // Arrange & Act
      const nullResult = ParameterValidation.sanitizeServiceCode(null as any);
      const undefinedResult = ParameterValidation.sanitizeServiceCode(undefined as any);

      // Assert
      expect(nullResult).toBe('');
      expect(undefinedResult).toBe('');
    });

    it('should preserve hyphens and underscores', () => {
      // Arrange
      const code = '  test-001_a  ';

      // Act
      const result = ParameterValidation.sanitizeServiceCode(code);

      // Assert
      expect(result).toBe('TEST-001_A');
    });
  });
});