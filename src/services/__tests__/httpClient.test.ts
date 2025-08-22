/**
 * HTTP Client Tests
 * Tests for HTTP client functionality
 */

import { HttpClient } from '../httpClient';
import { ApiConfig } from '../config';

// Mock fetch for testing
global.fetch = vi.fn();

describe('HttpClient', () => {
  let httpClient: HttpClient;
  const mockConfig: ApiConfig = {
    baseURL: 'http://localhost:4001',
    timeout: 5000,
    retryAttempts: 2,
    retryDelay: 500,
  };

  beforeEach(() => {
    httpClient = new HttpClient(mockConfig);
    vi.clearAllMocks();
  });

  describe('buildUrl', () => {
    it('should build correct URL from endpoint', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        statusText: 'OK',
        json: vi.fn().mockResolvedValue({ data: 'test' }),
        text: vi.fn().mockResolvedValue('test'),
        blob: vi.fn().mockResolvedValue(new Blob()),
        headers: new Headers({ 'content-type': 'application/json' }),
      };

      (global.fetch as any).mockResolvedValue(mockResponse);

      await httpClient.get('/v1/services');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:4001/v1/services',
        expect.any(Object)
      );
    });

    it('should handle endpoints with leading slash', async () => {
      const mockResponse = {
        ok: true,
        status: 200,
        statusText: 'OK',
        json: vi.fn().mockResolvedValue({ data: 'test' }),
        text: vi.fn().mockResolvedValue('test'),
        blob: vi.fn().mockResolvedValue(new Blob()),
        headers: new Headers({ 'content-type': 'application/json' }),
      };

      (global.fetch as any).mockResolvedValue(mockResponse);

      await httpClient.get('v1/services');

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:4001/v1/services',
        expect.any(Object)
      );
    });
  });

  describe('GET requests', () => {
    it('should make successful GET request', async () => {
      const mockData = { id: 1, name: 'Test Service' };
      const mockResponse = {
        ok: true,
        status: 200,
        statusText: 'OK',
        json: vi.fn().mockResolvedValue(mockData),
        text: vi.fn().mockResolvedValue(JSON.stringify(mockData)),
        blob: vi.fn().mockResolvedValue(new Blob()),
        headers: new Headers({ 'content-type': 'application/json' }),
      };

      (global.fetch as any).mockResolvedValue(mockResponse);

      const result = await httpClient.get('/v1/services/1');

      expect(result.data).toEqual(mockData);
      expect(result.status).toBe(200);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:4001/v1/services/1',
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          }),
        })
      );
    });
  });

  describe('POST requests', () => {
    it('should make successful POST request with data', async () => {
      const requestData = { name: 'New Service', code: 'NS001' };
      const responseData = { id: 1, ...requestData };
      const mockResponse = {
        ok: true,
        status: 201,
        statusText: 'Created',
        json: vi.fn().mockResolvedValue(responseData),
        text: vi.fn().mockResolvedValue(JSON.stringify(responseData)),
        blob: vi.fn().mockResolvedValue(new Blob()),
        headers: new Headers({ 'content-type': 'application/json' }),
      };

      (global.fetch as any).mockResolvedValue(mockResponse);

      const result = await httpClient.post('/v1/services', requestData);

      expect(result.data).toEqual(responseData);
      expect(result.status).toBe(201);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:4001/v1/services',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify(requestData),
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
    });
  });

  describe('Error handling', () => {
    it('should handle network errors', async () => {
      (global.fetch as any).mockRejectedValue(new TypeError('Failed to fetch'));

      await expect(httpClient.get('/v1/services')).rejects.toMatchObject({
        type: 'network',
        message: expect.stringContaining('connect to server'),
      });
    });

    it('should handle HTTP error responses', async () => {
      const errorResponse = {
        ok: false,
        status: 404,
        statusText: 'Not Found',
        json: vi.fn().mockResolvedValue({ message: 'Service not found' }),
        text: vi.fn().mockResolvedValue('{"message": "Service not found"}'),
        blob: vi.fn().mockResolvedValue(new Blob()),
        headers: new Headers({ 'content-type': 'application/json' }),
      };

      (global.fetch as any).mockResolvedValue(errorResponse);

      await expect(httpClient.get('/v1/services/999')).rejects.toMatchObject({
        type: 'validation',
        statusCode: 404,
      });
    });
  });
});