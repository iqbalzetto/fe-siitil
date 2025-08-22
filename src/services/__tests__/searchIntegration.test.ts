/**
 * Search and Filtering Integration Tests
 * Tests the complete search and filtering workflow with validation and transformation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiService } from '../apiService';
import { HttpClient } from '../httpClient';
import type { ApiError } from '../errors';
import {
  ServiceSearchRequest,
  ServiceResponse,
  ApiResponse,
} from '../../types';

// Mock HTTP client
const mockHttpClient = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
} as unknown as HttpClient;

// Test data
const mockServiceResponse: ServiceResponse = {
  id: 1,
  service_name: 'Test Service',
  service_code: 'TEST001',
  product: 'Test Product',
  description: 'Test Description',
  category: 'Test Category',
  sla_type: 'Standard',
  service_owner: 'Test Owner',
  status: 'Active',
  dependencies: ['DEP001', 'DEP002'],
  request_procedure: 'Test Procedure',
  updates: 'Test Updates',
  organization: 'Test Org',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-02T00:00:00Z',
};

describe('Search and Filtering Integration', () => {
  let apiService: ApiService;

  beforeEach(() => {
    vi.clearAllMocks();
    apiService = new ApiService(mockHttpClient);
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Complete search workflow', () => {
    it('should handle complete search workflow with validation and transformation', async () => {
      // Arrange
      const searchCriteria: ServiceSearchRequest = {
        query: '  test service  ',
        category: '  Test Category  ',
        status: 'Active',
        service_owner: '  Test Owner  ',
        organization: '  Test Org  ',
      };

      const mockResponse: ApiResponse<ServiceResponse[]> = {
        data: [mockServiceResponse],
        status: 'success',
        message: 'Search completed successfully',
      };

      vi.mocked(mockHttpClient.post).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.searchServices(searchCriteria);

      // Assert
      expect(mockHttpClient.post).toHaveBeenCalledWith('/v1/services/search', {
        query: 'test service',
        category: 'Test Category',
        status: 'Active',
        service_owner: 'Test Owner',
        organization: 'Test Org',
      });
      expect(result).toHaveLength(1);
      expect(result[0].service_name).toBe('Test Service');
    });

    it('should handle search with partial criteria', async () => {
      // Arrange
      const searchCriteria: ServiceSearchRequest = {
        query: 'test',
        status: 'Active',
      };

      const mockResponse: ApiResponse<ServiceResponse[]> = {
        data: [mockServiceResponse],
        status: 'success',
        message: 'Search completed successfully',
      };

      vi.mocked(mockHttpClient.post).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.searchServices(searchCriteria);

      // Assert
      expect(mockHttpClient.post).toHaveBeenCalledWith('/v1/services/search', {
        query: 'test',
        status: 'Active',
      });
      expect(result).toHaveLength(1);
    });

    it('should reject search with all invalid criteria', async () => {
      // Arrange
      const invalidCriteria = {
        query: 123,
        category: null,
        status: 'Invalid',
        service_owner: {},
        organization: [],
      } as any;

      // Act & Assert
      await expect(apiService.searchServices(invalidCriteria)).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid search criteria',
      });
    });
  });

  describe('Complete category filtering workflow', () => {
    it('should handle category filtering with validation and transformation', async () => {
      // Arrange
      const category = '  Test & Special/Category  ';
      const mockResponse: ApiResponse<ServiceResponse[]> = {
        data: [mockServiceResponse],
        status: 'success',
        message: 'Services retrieved successfully',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.getServicesByCategory(category);

      // Assert
      expect(mockHttpClient.get).toHaveBeenCalledWith(
        '/v1/services/category/Test%20%26%20Special%2FCategory'
      );
      expect(result).toHaveLength(1);
      expect(result[0].category).toBe('Test Category');
    });

    it('should reject invalid category parameters', async () => {
      // Arrange
      const invalidCategory = 123 as any;

      // Act & Assert
      await expect(apiService.getServicesByCategory(invalidCategory)).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid category parameter',
        details: {
          category: 'Category must be a string',
        },
      });
    });

    it('should reject empty category after trimming', async () => {
      // Arrange
      const emptyCategory = '   ';

      // Act & Assert
      await expect(apiService.getServicesByCategory(emptyCategory)).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid category parameter',
        details: {
          category: 'Category cannot be empty',
        },
      });
    });
  });

  describe('Complete service code lookup workflow', () => {
    it('should handle service code lookup with validation and transformation', async () => {
      // Arrange
      const serviceCode = '  test-001_a  ';
      const mockResponse: ApiResponse<ServiceResponse> = {
        data: mockServiceResponse,
        status: 'success',
        message: 'Service retrieved successfully',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.getServiceByCode(serviceCode);

      // Assert
      expect(mockHttpClient.get).toHaveBeenCalledWith('/v1/services/code/TEST-001_A');
      expect(result.service_code).toBe('TEST001');
    });

    it('should reject invalid service code parameters', async () => {
      // Arrange
      const invalidCode = 'TEST@001';

      // Act & Assert
      await expect(apiService.getServiceByCode(invalidCode)).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid service code parameter',
        details: {
          code: 'Service code can only contain letters, numbers, underscores, and hyphens',
        },
      });
    });

    it('should reject empty service code after trimming', async () => {
      // Arrange
      const emptyCode = '   ';

      // Act & Assert
      await expect(apiService.getServiceByCode(emptyCode)).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid service code parameter',
        details: {
          code: 'Service code cannot be empty',
        },
      });
    });

    it('should handle service code with maximum allowed length', async () => {
      // Arrange
      const longCode = 'A'.repeat(50); // Maximum allowed length
      const mockResponse: ApiResponse<ServiceResponse> = {
        data: mockServiceResponse,
        status: 'success',
        message: 'Service retrieved successfully',
      };

      vi.mocked(mockHttpClient.get).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.getServiceByCode(longCode);

      // Assert
      expect(mockHttpClient.get).toHaveBeenCalledWith(`/v1/services/code/${longCode}`);
      expect(result).toBeDefined();
    });

    it('should reject service code that exceeds maximum length', async () => {
      // Arrange
      const tooLongCode = 'A'.repeat(51); // Exceeds maximum length

      // Act & Assert
      await expect(apiService.getServiceByCode(tooLongCode)).rejects.toMatchObject({
        type: 'validation',
        message: 'Invalid service code parameter',
        details: {
          code: 'Service code must be less than 50 characters',
        },
      });
    });
  });

  describe('Error handling in search and filtering', () => {
    it('should handle network errors during search', async () => {
      // Arrange
      const searchCriteria: ServiceSearchRequest = {
        query: 'test',
      };

      const networkError: ApiError = {
        type: 'network',
        message: 'Unable to connect to server',
      };

      vi.mocked(mockHttpClient.post).mockRejectedValue(networkError);

      // Act & Assert
      await expect(apiService.searchServices(searchCriteria)).rejects.toEqual(networkError);
    });

    it('should handle server errors during category filtering', async () => {
      // Arrange
      const category = 'Test Category';
      const serverError: ApiError = {
        type: 'server',
        message: 'Internal server error',
        statusCode: 500,
      };

      vi.mocked(mockHttpClient.get).mockRejectedValue(serverError);

      // Act & Assert
      await expect(apiService.getServicesByCategory(category)).rejects.toEqual(serverError);
    });

    it('should handle not found errors during service code lookup', async () => {
      // Arrange
      const serviceCode = 'NONEXISTENT';
      const notFoundError: ApiError = {
        type: 'validation',
        message: 'Service not found',
        statusCode: 404,
      };

      vi.mocked(mockHttpClient.get).mockRejectedValue(notFoundError);

      // Act & Assert
      await expect(apiService.getServiceByCode(serviceCode)).rejects.toEqual(notFoundError);
    });
  });

  describe('Data transformation in search results', () => {
    it('should transform search results with null values correctly', async () => {
      // Arrange
      const searchCriteria: ServiceSearchRequest = {
        query: 'test',
      };

      const serviceWithNulls: ServiceResponse = {
        ...mockServiceResponse,
        product: null,
        description: null,
        category: null,
        sla_type: null,
        service_owner: null,
        status: null,
        request_procedure: null,
        updates: null,
        organization: null,
        updated_at: null,
      };

      const mockResponse: ApiResponse<ServiceResponse[]> = {
        data: [serviceWithNulls],
        status: 'success',
        message: 'Search completed successfully',
      };

      vi.mocked(mockHttpClient.post).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.searchServices(searchCriteria);

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].product).toBeNull();
      expect(result[0].description).toBeNull();
      expect(result[0].category).toBeNull();
      expect(result[0].sla_type).toBeNull();
      expect(result[0].service_owner).toBeNull();
      expect(result[0].status).toBeNull();
      expect(result[0].request_procedure).toBeNull();
      expect(result[0].updates).toBeNull();
      expect(result[0].organization).toBeNull();
      expect(result[0].updated_at).toBeNull();
    });

    it('should handle empty dependencies array in search results', async () => {
      // Arrange
      const searchCriteria: ServiceSearchRequest = {
        query: 'test',
      };

      const serviceWithEmptyDeps: ServiceResponse = {
        ...mockServiceResponse,
        dependencies: [],
      };

      const mockResponse: ApiResponse<ServiceResponse[]> = {
        data: [serviceWithEmptyDeps],
        status: 'success',
        message: 'Search completed successfully',
      };

      vi.mocked(mockHttpClient.post).mockResolvedValue({
        data: mockResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
      });

      // Act
      const result = await apiService.searchServices(searchCriteria);

      // Assert
      expect(result).toHaveLength(1);
      expect(result[0].dependencies).toEqual([]);
    });
  });
});