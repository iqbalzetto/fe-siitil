/**
 * Configuration Tests
 * Tests for API configuration and validation
 */

import { getApiConfig, validateApiConfig, ApiConfig } from '../config';

// Mock import.meta.env
const mockImportMeta = {
  env: {
    DEV: true,
    VITE_USE_PROXY: 'true',
    VITE_API_BASE_URL: 'http://localhost:4001',
    VITE_API_TIMEOUT: '10000',
    VITE_RETRY_ATTEMPTS: '3',
    VITE_RETRY_DELAY: '1000',
  },
};

// Mock import.meta
Object.defineProperty(globalThis, 'import', {
  value: { meta: mockImportMeta },
  writable: true,
});

describe('API Configuration', () => {
  describe('getApiConfig', () => {
    it('should return proxy configuration in development mode', () => {
      const config = getApiConfig();
      
      expect(config.baseURL).toBe('');
      expect(config.timeout).toBe(10000);
      expect(config.retryAttempts).toBe(3);
      expect(config.retryDelay).toBe(1000);
    });
  });

  describe('validateApiConfig', () => {
    it('should pass validation for valid configuration', () => {
      const validConfig: ApiConfig = {
        baseURL: 'http://localhost:4001',
        timeout: 10000,
        retryAttempts: 3,
        retryDelay: 1000,
      };

      expect(() => validateApiConfig(validConfig)).not.toThrow();
    });

    it('should throw error for null baseURL', () => {
      const invalidConfig: ApiConfig = {
        baseURL: null as any,
        timeout: 10000,
        retryAttempts: 3,
        retryDelay: 1000,
      };

      expect(() => validateApiConfig(invalidConfig)).toThrow('API base URL is required');
    });

    it('should throw error for invalid timeout', () => {
      const invalidConfig: ApiConfig = {
        baseURL: 'http://localhost:4001',
        timeout: 0,
        retryAttempts: 3,
        retryDelay: 1000,
      };

      expect(() => validateApiConfig(invalidConfig)).toThrow('API timeout must be greater than 0');
    });

    it('should throw error for negative retry attempts', () => {
      const invalidConfig: ApiConfig = {
        baseURL: 'http://localhost:4001',
        timeout: 10000,
        retryAttempts: -1,
        retryDelay: 1000,
      };

      expect(() => validateApiConfig(invalidConfig)).toThrow('Retry attempts must be non-negative');
    });

    it('should throw error for negative retry delay', () => {
      const invalidConfig: ApiConfig = {
        baseURL: 'http://localhost:4001',
        timeout: 10000,
        retryAttempts: 3,
        retryDelay: -1,
      };

      expect(() => validateApiConfig(invalidConfig)).toThrow('Retry delay must be non-negative');
    });
  });
});