/**
 * Change Request API Service
 * Handles all API calls related to change requests and comments
 */

import { httpClient, HttpResponse } from './httpClient';
import { 
  ChangeRequest, 
  CreateChangeRequestRequest, 
  UpdateChangeRequestRequest,
  ChangeRequestSearchRequest,
  ChangeRequestComment,
  CreateCommentRequest,
  UpdateCommentRequest,
  ApiResponse
} from '../types';
import { ChangeRequestTransformer } from './changeRequestTransformer';
import { ChangeRequestErrorHandler, ChangeRequestApiError } from './changeRequestErrors';
import { getChangeRequestConfig } from './changeRequestConfig';
import { 
  getMockChangeRequests, 
  getMockChangeRequestById, 
  getMockComments,
  createMockChangeRequest,
  updateMockChangeRequest,
  approveMockChangeRequest,
  rejectMockChangeRequest,
  createMockComment,
  updateMockComment,
  deleteMockComment,
  searchMockChangeRequests,
  filterMockChangeRequestsByServiceId,
  filterMockChangeRequestsByOrganization,
  filterMockChangeRequestsByRiskLevel
} from './mockData';

// API Response types for better type safety
export interface ChangeRequestApiResponse {
  data: any;
  message?: string;
  status: string;
}

export interface ChangeRequestListResponse {
  data: any[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface ChangeRequestApiService {
  // Change Request CRUD operations
  getAllChangeRequests(): Promise<ChangeRequest[]>;
  getChangeRequestById(id: number): Promise<ChangeRequest>;
  createChangeRequest(request: CreateChangeRequestRequest): Promise<ChangeRequest>;
  updateChangeRequest(id: number, request: UpdateChangeRequestRequest): Promise<ChangeRequest>;
  deleteChangeRequest(id: number): Promise<void>;
  
  // Search and filtering
  searchChangeRequests(criteria: ChangeRequestSearchRequest): Promise<ChangeRequest[]>;
  getChangeRequestsByServiceId(serviceId: number): Promise<ChangeRequest[]>;
  getChangeRequestsByOrganization(organization: string): Promise<ChangeRequest[]>;
  getChangeRequestsByRiskLevel(riskLevel: string): Promise<ChangeRequest[]>;
  
  // Approval operations
  approveChangeRequest(id: number, message?: string): Promise<ChangeRequest>;
  rejectChangeRequest(id: number, message: string): Promise<ChangeRequest>;
  
  // Validation
  validateChangeRequest(request: CreateChangeRequestRequest | UpdateChangeRequestRequest): Promise<boolean>;
}

export interface CommentApiService {
  // Comment operations
  getCommentsByChangeRequestId(changeRequestId: number): Promise<ChangeRequestComment[]>;
  createComment(comment: CreateCommentRequest): Promise<ChangeRequestComment>;
  updateComment(id: number, comment: UpdateCommentRequest): Promise<ChangeRequestComment>;
  deleteComment(id: number): Promise<void>;
}

/**
 * Check if we should use mock data
 */
const shouldUseMockData = (): boolean => {
  return import.meta.env.VITE_USE_MOCK_DATA === 'true';
};

/**
 * Change Request API Service Implementation
 */
class ChangeRequestApiServiceImpl implements ChangeRequestApiService {
  private readonly config = getChangeRequestConfig();
  private readonly baseEndpoint = this.config.endpoints.changeRequests;

  /**
   * Get all change requests
   */
  async getAllChangeRequests(): Promise<ChangeRequest[]> {
    if (shouldUseMockData()) {
      console.log('Using mock data for getAllChangeRequests');
      return await getMockChangeRequests();
    }

    try {
      const response: HttpResponse<ChangeRequestListResponse> = await httpClient.get(this.baseEndpoint);
      
      // Handle both direct array response and wrapped response
      const data = Array.isArray(response.data) ? response.data : response.data.data;
      
      if (!Array.isArray(data)) {
        throw new Error('Invalid response format: expected array of change requests');
      }
      
      return data.map(item => ChangeRequestTransformer.transformFromApi(item));
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'fetch');
      throw new Error(apiError.message);
    }
  }

  /**
   * Get change request by ID
   */
  async getChangeRequestById(id: number): Promise<ChangeRequest> {
    if (!id || id <= 0) {
      throw new Error('Invalid change request ID');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for getChangeRequestById:', id);
      const mockData = await getMockChangeRequestById(id);
      if (!mockData) {
        throw new Error('Change request not found');
      }
      return mockData;
    }
    
    try {
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.get(`${this.baseEndpoint}/${id}`);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Change request not found');
      }
      
      return ChangeRequestTransformer.transformFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'fetch');
      throw new Error(apiError.message);
    }
  }

  /**
   * Create new change request
   */
  async createChangeRequest(request: CreateChangeRequestRequest): Promise<ChangeRequest> {
    // Validate request data
    await this.validateChangeRequest(request);
    
    try {
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.post(this.baseEndpoint, request);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Failed to create change request: no data returned');
      }
      
      return ChangeRequestTransformer.transformFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'create');
      throw new Error(apiError.message);
    }
  }

  /**
   * Update existing change request
   */
  async updateChangeRequest(id: number, request: UpdateChangeRequestRequest): Promise<ChangeRequest> {
    if (!id || id <= 0) {
      throw new Error('Invalid change request ID');
    }
    
    // Validate request data
    await this.validateChangeRequest(request);
    
    try {
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.put(`${this.baseEndpoint}/${id}`, request);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Failed to update change request: no data returned');
      }
      
      return ChangeRequestTransformer.transformFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'update');
      throw new Error(apiError.message);
    }
  }

  /**
   * Delete change request
   */
  async deleteChangeRequest(id: number): Promise<void> {
    if (!id || id <= 0) {
      throw new Error('Invalid change request ID');
    }
    
    try {
      await httpClient.delete(`${this.baseEndpoint}/${id}`);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'delete');
      throw new Error(apiError.message);
    }
  }

  /**
   * Search change requests with criteria
   */
  async searchChangeRequests(criteria: ChangeRequestSearchRequest): Promise<ChangeRequest[]> {
    if (shouldUseMockData()) {
      console.log('Using mock data for searchChangeRequests:', criteria);
      return await searchMockChangeRequests(criteria);
    }

    try {
      const queryParams = new URLSearchParams();
      
      // Build query parameters with proper encoding
      if (criteria.search?.trim()) {
        queryParams.append('search', criteria.search.trim());
      }
      if (criteria.service_id && criteria.service_id > 0) {
        queryParams.append('service_id', criteria.service_id.toString());
      }
      if (criteria.organization?.trim()) {
        queryParams.append('organization', criteria.organization.trim());
      }
      if (criteria.risk_level?.trim()) {
        queryParams.append('risk_level', criteria.risk_level.trim());
      }

      const endpoint = queryParams.toString() 
        ? `${this.baseEndpoint}/search?${queryParams.toString()}`
        : `${this.baseEndpoint}/search`;
        
      const response: HttpResponse<ChangeRequestListResponse> = await httpClient.get(endpoint);
      
      // Handle both direct array response and wrapped response
      const data = Array.isArray(response.data) ? response.data : response.data.data;
      
      if (!Array.isArray(data)) {
        return []; // Return empty array if no results
      }
      
      return data.map(item => ChangeRequestTransformer.transformFromApi(item));
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'search');
      throw new Error(apiError.message);
    }
  }

  /**
   * Get change requests by service ID
   */
  async getChangeRequestsByServiceId(serviceId: number): Promise<ChangeRequest[]> {
    if (!serviceId || serviceId <= 0) {
      throw new Error('Invalid service ID');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for getChangeRequestsByServiceId:', serviceId);
      return await filterMockChangeRequestsByServiceId(serviceId);
    }
    
    try {
      const response: HttpResponse<ChangeRequestListResponse> = await httpClient.get(`${this.baseEndpoint}/service/${serviceId}`);
      
      // Handle both direct array response and wrapped response
      const data = Array.isArray(response.data) ? response.data : response.data.data;
      
      if (!Array.isArray(data)) {
        return []; // Return empty array if no results
      }
      
      return data.map(item => ChangeRequestTransformer.transformFromApi(item));
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'fetch');
      throw new Error(apiError.message);
    }
  }

  /**
   * Get change requests by organization
   */
  async getChangeRequestsByOrganization(organization: string): Promise<ChangeRequest[]> {
    if (!organization?.trim()) {
      throw new Error('Organization name is required');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for getChangeRequestsByOrganization:', organization);
      return await filterMockChangeRequestsByOrganization(organization);
    }
    
    try {
      const encodedOrg = encodeURIComponent(organization.trim());
      const response: HttpResponse<ChangeRequestListResponse> = await httpClient.get(`${this.baseEndpoint}/organization/${encodedOrg}`);
      
      // Handle both direct array response and wrapped response
      const data = Array.isArray(response.data) ? response.data : response.data.data;
      
      if (!Array.isArray(data)) {
        return []; // Return empty array if no results
      }
      
      return data.map(item => ChangeRequestTransformer.transformFromApi(item));
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'fetch');
      throw new Error(apiError.message);
    }
  }

  /**
   * Get change requests by risk level
   */
  async getChangeRequestsByRiskLevel(riskLevel: string): Promise<ChangeRequest[]> {
    if (!riskLevel?.trim()) {
      throw new Error('Risk level is required');
    }
    
    const validRiskLevels = ['Low', 'Medium', 'High'];
    if (!validRiskLevels.includes(riskLevel)) {
      throw new Error(`Invalid risk level. Must be one of: ${validRiskLevels.join(', ')}`);
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for getChangeRequestsByRiskLevel:', riskLevel);
      return await filterMockChangeRequestsByRiskLevel(riskLevel);
    }
    
    try {
      const encodedRiskLevel = encodeURIComponent(riskLevel.trim());
      const response: HttpResponse<ChangeRequestListResponse> = await httpClient.get(`${this.baseEndpoint}/risk-level/${encodedRiskLevel}`);
      
      // Handle both direct array response and wrapped response
      const data = Array.isArray(response.data) ? response.data : response.data.data;
      
      if (!Array.isArray(data)) {
        return []; // Return empty array if no results
      }
      
      return data.map(item => ChangeRequestTransformer.transformFromApi(item));
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'fetch');
      throw new Error(apiError.message);
    }
  }

  /**
   * Approve change request
   */
  async approveChangeRequest(id: number, message?: string): Promise<ChangeRequest> {
    if (!id || id <= 0) {
      throw new Error('Invalid change request ID');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for approveChangeRequest:', id);
      return await approveMockChangeRequest(id, message);
    }
    
    try {
      const requestBody = message?.trim() ? { approve_message: message.trim() } : {};
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.put(`${this.baseEndpoint}/${id}/approve`, requestBody);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Failed to approve change request: no data returned');
      }
      
      return ChangeRequestTransformer.transformFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'approve');
      throw new Error(apiError.message);
    }
  }

  /**
   * Reject change request
   */
  async rejectChangeRequest(id: number, message: string): Promise<ChangeRequest> {
    if (!id || id <= 0) {
      throw new Error('Invalid change request ID');
    }
    
    if (!message?.trim()) {
      throw new Error('Rejection message is required');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for rejectChangeRequest:', id);
      return await rejectMockChangeRequest(id, message);
    }
    
    try {
      const requestBody = { 
        approve_message: message.trim(),
        status: 'Rejected' 
      };
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.put(`${this.baseEndpoint}/${id}`, requestBody);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Failed to reject change request: no data returned');
      }
      
      return ChangeRequestTransformer.transformFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'update');
      throw new Error(apiError.message);
    }
  }

  /**
   * Validate change request data
   */
  async validateChangeRequest(request: CreateChangeRequestRequest | UpdateChangeRequestRequest): Promise<boolean> {
    const validation = this.config.validation;
    
    // Validate title if present
    if ('change_title' in request && request.change_title !== undefined) {
      if (!request.change_title?.trim()) {
        throw new Error('Change title is required');
      }
      if (request.change_title.length < validation.titleMinLength) {
        throw new Error(`Change title must be at least ${validation.titleMinLength} characters`);
      }
      if (request.change_title.length > validation.titleMaxLength) {
        throw new Error(`Change title must not exceed ${validation.titleMaxLength} characters`);
      }
    }
    
    // Validate description if present
    if (request.description !== undefined && request.description !== null) {
      if (request.description.length > validation.descriptionMaxLength) {
        throw new Error(`Description must not exceed ${validation.descriptionMaxLength} characters`);
      }
    }
    
    // Validate justification if present
    if (request.justification !== undefined && request.justification !== null) {
      if (request.justification.length > validation.justificationMaxLength) {
        throw new Error(`Justification must not exceed ${validation.justificationMaxLength} characters`);
      }
    }
    
    // Validate risk level if present
    if ('risk_level' in request && request.risk_level !== undefined && request.risk_level !== null) {
      const validRiskLevels = ['Low', 'Medium', 'High'];
      if (!validRiskLevels.includes(request.risk_level)) {
        throw new Error(`Invalid risk level. Must be one of: ${validRiskLevels.join(', ')}`);
      }
    }
    
    return true;
  }
}

/**
 * Comment API Service Implementation
 */
class CommentApiServiceImpl implements CommentApiService {
  private readonly config = getChangeRequestConfig();
  private readonly baseEndpoint = this.config.endpoints.comments;

  /**
   * Get comments by change request ID
   */
  async getCommentsByChangeRequestId(changeRequestId: number): Promise<ChangeRequestComment[]> {
    if (!changeRequestId || changeRequestId <= 0) {
      throw new Error('Invalid change request ID');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for getCommentsByChangeRequestId:', changeRequestId);
      return await getMockComments(changeRequestId);
    }
    
    try {
      const response: HttpResponse<ChangeRequestListResponse> = await httpClient.get(`${this.baseEndpoint}/change-request/${changeRequestId}`);
      
      // Handle both direct array response and wrapped response
      const data = Array.isArray(response.data) ? response.data : response.data.data;
      
      if (!Array.isArray(data)) {
        return []; // Return empty array if no comments
      }
      
      return data.map(item => ChangeRequestTransformer.transformCommentFromApi(item));
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'fetch');
      throw new Error(apiError.message);
    }
  }

  /**
   * Create new comment
   */
  async createComment(comment: CreateCommentRequest): Promise<ChangeRequestComment> {
    if (!comment.change_request_id || comment.change_request_id <= 0) {
      throw new Error('Invalid change request ID');
    }
    
    if (!comment.message?.trim()) {
      throw new Error('Comment message is required');
    }
    
    if (comment.message.length > this.config.ui.maxCommentLength) {
      throw new Error(`Comment must not exceed ${this.config.ui.maxCommentLength} characters`);
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for createComment:', comment.change_request_id);
      return await createMockComment(comment.change_request_id, comment.message, comment.user_id || 1);
    }
    
    try {
      const requestData = {
        ...comment,
        message: comment.message.trim()
      };
      
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.post(this.baseEndpoint, requestData);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Failed to create comment: no data returned');
      }
      
      return ChangeRequestTransformer.transformCommentFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'create');
      throw new Error(apiError.message);
    }
  }

  /**
   * Update existing comment
   */
  async updateComment(id: number, comment: UpdateCommentRequest): Promise<ChangeRequestComment> {
    if (!id || id <= 0) {
      throw new Error('Invalid comment ID');
    }
    
    if (!comment.message?.trim()) {
      throw new Error('Comment message is required');
    }
    
    if (comment.message.length > this.config.ui.maxCommentLength) {
      throw new Error(`Comment must not exceed ${this.config.ui.maxCommentLength} characters`);
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for updateComment:', id);
      return await updateMockComment(id, comment.message);
    }
    
    try {
      const requestData = {
        ...comment,
        message: comment.message.trim()
      };
      
      const response: HttpResponse<ChangeRequestApiResponse> = await httpClient.put(`${this.baseEndpoint}/${id}`, requestData);
      
      // Handle both direct object response and wrapped response
      const data = response.data.data || response.data;
      
      if (!data) {
        throw new Error('Failed to update comment: no data returned');
      }
      
      return ChangeRequestTransformer.transformCommentFromApi(data);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'update');
      throw new Error(apiError.message);
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(id: number): Promise<void> {
    if (!id || id <= 0) {
      throw new Error('Invalid comment ID');
    }

    if (shouldUseMockData()) {
      console.log('Using mock data for deleteComment:', id);
      return await deleteMockComment(id);
    }
    
    try {
      await httpClient.delete(`${this.baseEndpoint}/${id}`);
    } catch (error) {
      const apiError = ChangeRequestErrorHandler.handleApiError(error, 'delete');
      throw new Error(apiError.message);
    }
  }
}

// Export service instances
export const changeRequestApiService = new ChangeRequestApiServiceImpl();
export const commentApiService = new CommentApiServiceImpl();