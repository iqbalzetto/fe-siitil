/**
 * API Service
 * Main service layer for communicating with the Go backend API
 */

import { httpClient, HttpClient, RequestOptions } from './httpClient';
import { SearchValidation, ParameterValidation } from './validation';
import type { ApiError } from './errors';
import {
  Service,
  ServiceResponse,
  CreateServiceRequest,
  UpdateServiceRequest,
  ServiceSearchRequest,
  ApiResponse,
} from '../types';

/**
 * API Service Interface
 * Defines all available API operations
 */
export interface IApiService {
  // Service CRUD operations
  getAllServices(): Promise<Service[]>;
  getServiceById(id: number): Promise<Service>;
  createService(service: CreateServiceRequest): Promise<Service>;
  updateService(id: number, service: UpdateServiceRequest): Promise<Service>;
  deleteService(id: number): Promise<void>;
  
  // Search and filtering
  searchServices(criteria: ServiceSearchRequest): Promise<Service[]>;
  getServicesByCategory(category: string): Promise<Service[]>;
  getServiceByCode(code: string): Promise<Service>;
  
  // Export functionality
  exportServicesToExcel(): Promise<Blob>;
}

/**
 * API Service Implementation
 * Implements all API operations with proper error handling and data transformation
 */
export class ApiService implements IApiService {
  private client: HttpClient;

  constructor(client: HttpClient = httpClient) {
    this.client = client;
  }

  /**
   * Get all services
   */
  async getAllServices(): Promise<Service[]> {
    const response = await this.client.get<ApiResponse<ServiceResponse[]>>('/v1/services');
    return response.data.data.map(this.transformServiceFromApi);
  }

  /**
   * Get service by ID
   */
  async getServiceById(id: number): Promise<Service> {
    const response = await this.client.get<ApiResponse<ServiceResponse>>(`/v1/services/${id}`);
    return this.transformServiceFromApi(response.data.data);
  }

  /**
   * Create new service
   */
  async createService(service: CreateServiceRequest): Promise<Service> {
    const response = await this.client.post<ApiResponse<ServiceResponse>>(
      '/v1/services',
      service
    );
    return this.transformServiceFromApi(response.data.data);
  }

  /**
   * Update existing service
   */
  async updateService(id: number, service: UpdateServiceRequest): Promise<Service> {
    const response = await this.client.put<ApiResponse<ServiceResponse>>(
      `/v1/services/${id}`,
      service
    );
    return this.transformServiceFromApi(response.data.data);
  }

  /**
   * Delete service
   */
  async deleteService(id: number): Promise<void> {
    await this.client.delete(`/v1/services/${id}`);
  }

  /**
   * Search services with criteria
   */
  async searchServices(criteria: ServiceSearchRequest): Promise<Service[]> {
    // Validate search criteria
    const validation = SearchValidation.validateSearchCriteria(criteria);
    if (!validation.isValid) {
      const error: ApiError = {
        type: 'validation',
        message: 'Invalid search criteria',
        details: validation.errors.reduce((acc, error) => {
          acc[error.field] = error.message;
          return acc;
        }, {} as Record<string, string>),
      };
      throw error;
    }

    // Sanitize search criteria
    const sanitizedCriteria = SearchValidation.sanitizeSearchCriteria(criteria);

    // Check if sanitized criteria is empty
    if (Object.keys(sanitizedCriteria).length === 0) {
      const error: ApiError = {
        type: 'validation',
        message: 'At least one search criterion must be provided',
      };
      throw error;
    }

    const response = await this.client.post<ApiResponse<ServiceResponse[]>>(
      '/v1/services/search',
      sanitizedCriteria
    );
    return response.data.data.map(this.transformServiceFromApi);
  }

  /**
   * Get services by category
   */
  async getServicesByCategory(category: string): Promise<Service[]> {
    // Validate category parameter
    const validation = ParameterValidation.validateCategory(category);
    if (!validation.isValid) {
      const error: ApiError = {
        type: 'validation',
        message: 'Invalid category parameter',
        details: validation.errors.reduce((acc, error) => {
          acc[error.field] = error.message;
          return acc;
        }, {} as Record<string, string>),
      };
      throw error;
    }

    // Sanitize category parameter
    const sanitizedCategory = ParameterValidation.sanitizeCategory(category);

    const response = await this.client.get<ApiResponse<ServiceResponse[]>>(
      `/v1/services/category/${encodeURIComponent(sanitizedCategory)}`
    );
    return response.data.data.map(this.transformServiceFromApi);
  }

  /**
   * Get service by code
   */
  async getServiceByCode(code: string): Promise<Service> {
    // Validate service code parameter
    const validation = ParameterValidation.validateServiceCode(code);
    if (!validation.isValid) {
      const error: ApiError = {
        type: 'validation',
        message: 'Invalid service code parameter',
        details: validation.errors.reduce((acc, error) => {
          acc[error.field] = error.message;
          return acc;
        }, {} as Record<string, string>),
      };
      throw error;
    }

    // Sanitize service code parameter
    const sanitizedCode = ParameterValidation.sanitizeServiceCode(code);

    const response = await this.client.get<ApiResponse<ServiceResponse>>(
      `/v1/services/code/${encodeURIComponent(sanitizedCode)}`
    );
    return this.transformServiceFromApi(response.data.data);
  }

  /**
   * Export services to Excel
   */
  async exportServicesToExcel(): Promise<Blob> {
    const options: RequestOptions = {
      skipRetry: true, // Don't retry file downloads
    };
    
    const response = await this.client.get<Blob>(
      '/v1/services/export-to-excel',
      options
    );
    
    return response.data;
  }

  /**
   * Transform service data from API response to frontend format
   */
  private transformServiceFromApi(apiService: ServiceResponse): Service {
    return {
      id: apiService.id,
      service_name: apiService.service_name,
      service_code: apiService.service_code,
      product: apiService.product,
      description: apiService.description,
      category: apiService.category,
      sla_type: apiService.sla_type,
      service_owner: apiService.service_owner,
      status: apiService.status,
      dependencies: apiService.dependencies || [],
      request_procedure: apiService.request_procedure,
      updates: apiService.updates,
      organization: apiService.organization,
      created_at: apiService.created_at,
      updated_at: apiService.updated_at,
    };
  }
}

/**
 * Default API service instance
 */
export const apiService = new ApiService();