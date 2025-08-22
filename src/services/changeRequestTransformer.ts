/**
 * Change Request Data Transformer
 * Handles data transformation between Go backend and TypeScript frontend
 */

import { 
  ChangeRequest, 
  CreateChangeRequestRequest, 
  UpdateChangeRequestRequest, 
  ChangeRequestFormData,
  ChangeRequestComment,
  CreateCommentRequest,
  UpdateCommentRequest
} from '../types';

export class ChangeRequestTransformer {
  /**
   * Convert backend API response to frontend ChangeRequest format
   */
  static transformFromApi(apiResponse: any): ChangeRequest {
    return {
      id: apiResponse.id,
      change_title: apiResponse.change_title,
      organization: apiResponse.organization,
      product: apiResponse.product,
      service_id: apiResponse.service_id,
      requestor_name: apiResponse.requestor_name,
      requestor_contact: apiResponse.requestor_contact,
      requestor_organization: apiResponse.requestor_organization,
      description: apiResponse.description,
      justification: apiResponse.justification,
      attachment: apiResponse.attachment,
      risk_description: apiResponse.risk_description,
      risk_level: apiResponse.risk_level as 'Low' | 'Medium' | 'High' | null,
      impact_description: apiResponse.impact_description,
      impacted_services: apiResponse.impacted_services || [],
      approvers: apiResponse.approvers || [],
      approve_message: apiResponse.approve_message,
      created_at: apiResponse.created_at,
      updated_at: apiResponse.updated_at,
      status: this.determineStatus(apiResponse),
      created_by_user_id: apiResponse.created_by_user_id
    };
  }

  /**
   * Convert frontend form data to backend create request format
   */
  static transformToCreateRequest(formData: ChangeRequestFormData): CreateChangeRequestRequest {
    return {
      change_title: formData.title,
      organization: formData.organization || undefined,
      product: formData.product || undefined,
      service_id: formData.service_id || undefined,
      requestor_name: formData.requestor_name || undefined,
      requestor_contact: formData.requestor_contact || undefined,
      requestor_organization: formData.requestor_organization || undefined,
      description: formData.description || undefined,
      justification: formData.justification || undefined,
      attachment: formData.attachment_urls.length > 0 ? formData.attachment_urls.join(',') : undefined,
      risk_description: formData.risk_description || undefined,
      risk_level: formData.risk_level || undefined,
      impact_description: formData.impact_description || undefined,
      impacted_services: formData.impacted_services || [],
      approvers: formData.approvers || []
    };
  }

  /**
   * Convert frontend form data to backend update request format
   */
  static transformToUpdateRequest(formData: Partial<ChangeRequestFormData>): UpdateChangeRequestRequest {
    const request: UpdateChangeRequestRequest = {};
    
    if (formData.title !== undefined) request.change_title = formData.title;
    if (formData.organization !== undefined) request.organization = formData.organization;
    if (formData.product !== undefined) request.product = formData.product;
    if (formData.service_id !== undefined) request.service_id = formData.service_id;
    if (formData.requestor_name !== undefined) request.requestor_name = formData.requestor_name;
    if (formData.requestor_contact !== undefined) request.requestor_contact = formData.requestor_contact;
    if (formData.requestor_organization !== undefined) request.requestor_organization = formData.requestor_organization;
    if (formData.description !== undefined) request.description = formData.description;
    if (formData.justification !== undefined) request.justification = formData.justification;
    if (formData.attachment_urls !== undefined) {
      request.attachment = formData.attachment_urls.length > 0 ? formData.attachment_urls.join(',') : undefined;
    }
    if (formData.risk_description !== undefined) request.risk_description = formData.risk_description;
    if (formData.risk_level !== undefined) request.risk_level = formData.risk_level;
    if (formData.impact_description !== undefined) request.impact_description = formData.impact_description;
    if (formData.impacted_services !== undefined) request.impacted_services = formData.impacted_services;
    if (formData.approvers !== undefined) request.approvers = formData.approvers;
    if (formData.approve_message !== undefined) request.approve_message = formData.approve_message;
    
    return request;
  }

  /**
   * Convert backend ChangeRequest to frontend form data format
   */
  static transformToFormData(changeRequest: ChangeRequest): ChangeRequestFormData {
    return {
      title: changeRequest.change_title,
      organization: changeRequest.organization || '',
      product: changeRequest.product || '',
      service_id: changeRequest.service_id,
      requestor_name: changeRequest.requestor_name || '',
      requestor_contact: changeRequest.requestor_contact || '',
      requestor_organization: changeRequest.requestor_organization || '',
      description: changeRequest.description || '',
      justification: changeRequest.justification || '',
      attachment_urls: changeRequest.attachment ? changeRequest.attachment.split(',').filter(url => url.trim()) : [],
      risk_description: changeRequest.risk_description || '',
      risk_level: changeRequest.risk_level,
      impact_description: changeRequest.impact_description || '',
      impacted_services: changeRequest.impacted_services,
      approvers: changeRequest.approvers,
      approve_message: changeRequest.approve_message || ''
    };
  }

  /**
   * Determine status based on backend data
   */
  private static determineStatus(apiResponse: any): 'Submitted' | 'In Review' | 'Approved' | 'Rejected' {
    // If there's an approval message, check if it indicates approval or rejection
    if (apiResponse.approve_message) {
      // This logic may need to be adjusted based on actual backend implementation
      const message = apiResponse.approve_message.toLowerCase();
      if (message.includes('approved') || message.includes('accept')) {
        return 'Approved';
      } else if (message.includes('rejected') || message.includes('deny')) {
        return 'Rejected';
      }
    }
    
    // If there's risk or impact assessment, it's in review
    if (apiResponse.risk_description || apiResponse.impact_description) {
      return 'In Review';
    }
    
    // Default to submitted
    return 'Submitted';
  }

  /**
   * Transform comment from API response
   */
  static transformCommentFromApi(apiResponse: any): ChangeRequestComment {
    return {
      id: apiResponse.id,
      change_request_id: apiResponse.change_request_id,
      user_id: apiResponse.user_id,
      message: apiResponse.message,
      created_at: apiResponse.created_at,
      author_name: apiResponse.author_name,
      author_role: apiResponse.author_role
    };
  }

  /**
   * Transform comment create request
   */
  static transformToCreateCommentRequest(changeRequestId: number, message: string): CreateCommentRequest {
    return {
      change_request_id: changeRequestId,
      message: message
    };
  }

  /**
   * Transform comment update request
   */
  static transformToUpdateCommentRequest(message: string): UpdateCommentRequest {
    return {
      message: message
    };
  }

  /**
   * Handle date formatting for display
   */
  static formatDate(dateString: string): string {
    try {
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return dateString;
    }
  }

  /**
   * Handle date formatting for datetime display
   */
  static formatDateTime(dateString: string): string {
    try {
      return new Date(dateString).toLocaleString();
    } catch (error) {
      return dateString;
    }
  }

  /**
   * Parse attachment URLs from backend string format
   */
  static parseAttachmentUrls(attachment: string | null): string[] {
    if (!attachment) return [];
    return attachment.split(',').map(url => url.trim()).filter(url => url.length > 0);
  }

  /**
   * Convert attachment URLs array to backend string format
   */
  static formatAttachmentUrls(urls: string[]): string | undefined {
    const validUrls = urls.filter(url => url.trim().length > 0);
    return validUrls.length > 0 ? validUrls.join(',') : undefined;
  }
}