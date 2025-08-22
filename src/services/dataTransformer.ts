/**
 * Data Transformer
 * Handles data transformation between frontend and backend formats
 * Includes snake_case to camelCase conversion, date parsing, and array handling
 */

import {
  Service,
  ServiceFormData,
  CreateServiceRequest,
  UpdateServiceRequest,
  ServiceResponse,
} from '../types';

/**
 * Data Transformer Interface
 */
export interface IDataTransformer {
  // Service transformations
  transformServiceFromApi(apiService: ServiceResponse): Service;
  transformServiceToApi(formData: ServiceFormData): CreateServiceRequest;
  transformServiceUpdateToApi(formData: Partial<ServiceFormData>): UpdateServiceRequest;
  
  // Form data transformations
  transformServiceToFormData(service: Service): ServiceFormData;
  
  // Date transformations
  parseApiDate(dateString: string | null): Date;
  formatDateForApi(date: Date): string;
  parseGoTimeFormat(dateString: string): Date;
  
  // Array transformations
  parseApiArray(arrayData: string[] | null): string[];
  formatArrayForApi(array: string[]): string[];
  parsePostgreSQLArray(arrayString: string): string[];
  formatPostgreSQLArray(array: string[]): string[];
  
  // Case conversion utilities
  snakeToCamel(str: string): string;
  camelToSnake(str: string): string;
  transformObjectToCamelCase<T>(obj: Record<string, any>): T;
  transformObjectToSnakeCase<T>(obj: Record<string, any>): T;
}

/**
 * Data Transformer Implementation
 */
export class DataTransformer implements IDataTransformer {
  
  /**
   * Convert snake_case string to camelCase
   */
  snakeToCamel(str: string): string {
    return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  /**
   * Convert camelCase string to snake_case
   */
  camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }

  /**
   * Transform object keys from snake_case to camelCase
   */
  transformObjectToCamelCase<T>(obj: Record<string, any>): T {
    if (obj === null || obj === undefined) {
      return obj as T;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => 
        typeof item === 'object' ? this.transformObjectToCamelCase(item) : item
      ) as T;
    }

    if (typeof obj !== 'object') {
      return obj as T;
    }

    const transformed: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(obj)) {
      const camelKey = this.snakeToCamel(key);
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        transformed[camelKey] = this.transformObjectToCamelCase(value);
      } else if (Array.isArray(value)) {
        transformed[camelKey] = value.map(item => 
          typeof item === 'object' ? this.transformObjectToCamelCase(item) : item
        );
      } else {
        transformed[camelKey] = value;
      }
    }

    return transformed as T;
  }

  /**
   * Transform object keys from camelCase to snake_case
   */
  transformObjectToSnakeCase<T>(obj: Record<string, any>): T {
    if (obj === null || obj === undefined) {
      return obj as T;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => 
        typeof item === 'object' ? this.transformObjectToSnakeCase(item) : item
      ) as T;
    }

    if (typeof obj !== 'object') {
      return obj as T;
    }

    const transformed: Record<string, any> = {};
    
    for (const [key, value] of Object.entries(obj)) {
      const snakeKey = this.camelToSnake(key);
      
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        transformed[snakeKey] = this.transformObjectToSnakeCase(value);
      } else if (Array.isArray(value)) {
        transformed[snakeKey] = value.map(item => 
          typeof item === 'object' ? this.transformObjectToSnakeCase(item) : item
        );
      } else {
        transformed[snakeKey] = value;
      }
    }

    return transformed as T;
  }
  /**
   * Transform service data from API response to frontend format
   */
  transformServiceFromApi(apiService: ServiceResponse): Service {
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
      dependencies: this.parseApiArray(apiService.dependencies),
      request_procedure: apiService.request_procedure,
      updates: apiService.updates,
      organization: apiService.organization,
      created_at: apiService.created_at,
      updated_at: apiService.updated_at,
    };
  }

  /**
   * Transform frontend form data to API create request format
   */
  transformServiceToApi(formData: ServiceFormData): CreateServiceRequest {
    return {
      service_name: formData.service_name.trim(),
      service_code: formData.service_code.trim(),
      product: formData.product?.trim() || undefined,
      description: formData.description?.trim() || undefined,
      category: formData.category?.trim() || undefined,
      sla_type: formData.sla_type?.trim() || undefined,
      service_owner: formData.service_owner?.trim() || undefined,
      status: formData.status || undefined,
      dependencies: this.formatArrayForApi(formData.dependencies),
      request_procedure: formData.request_procedure?.trim() || undefined,
      updates: formData.updates?.trim() || undefined,
      organization: formData.organization?.trim() || undefined,
    };
  }

  /**
   * Transform frontend form data to API update request format
   */
  transformServiceUpdateToApi(formData: Partial<ServiceFormData>): UpdateServiceRequest {
    const updateData: UpdateServiceRequest = {};

    if (formData.service_name !== undefined) {
      updateData.service_name = formData.service_name.trim();
    }
    if (formData.service_code !== undefined) {
      updateData.service_code = formData.service_code.trim();
    }
    if (formData.product !== undefined) {
      updateData.product = formData.product?.trim() || undefined;
    }
    if (formData.description !== undefined) {
      updateData.description = formData.description?.trim() || undefined;
    }
    if (formData.category !== undefined) {
      updateData.category = formData.category?.trim() || undefined;
    }
    if (formData.sla_type !== undefined) {
      updateData.sla_type = formData.sla_type?.trim() || undefined;
    }
    if (formData.service_owner !== undefined) {
      updateData.service_owner = formData.service_owner?.trim() || undefined;
    }
    if (formData.status !== undefined) {
      updateData.status = formData.status || undefined;
    }
    if (formData.dependencies !== undefined) {
      updateData.dependencies = this.formatArrayForApi(formData.dependencies);
    }
    if (formData.request_procedure !== undefined) {
      updateData.request_procedure = formData.request_procedure?.trim() || undefined;
    }
    if (formData.updates !== undefined) {
      updateData.updates = formData.updates?.trim() || undefined;
    }
    if (formData.organization !== undefined) {
      updateData.organization = formData.organization?.trim() || undefined;
    }

    return updateData;
  }

  /**
   * Transform service to form data for editing
   */
  transformServiceToFormData(service: Service): ServiceFormData {
    return {
      service_name: service.service_name,
      service_code: service.service_code,
      product: service.product || '',
      description: service.description || '',
      category: service.category || '',
      sla_type: service.sla_type || '',
      service_owner: service.service_owner || '',
      status: (service.status as 'Active' | 'Inactive') || 'Active',
      dependencies: service.dependencies || [],
      request_procedure: service.request_procedure || '',
      updates: service.updates || '',
      organization: service.organization || '',
    };
  }

  /**
   * Parse API date string to Date object
   */
  parseApiDate(dateString: string | null): Date {
    if (!dateString) {
      return new Date();
    }

    // Handle Go time format (RFC3339)
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      console.warn(`Invalid date string: ${dateString}`);
      return new Date();
    }

    return date;
  }

  /**
   * Parse Go time format specifically (RFC3339/ISO8601)
   */
  parseGoTimeFormat(dateString: string): Date {
    if (!dateString) {
      throw new Error('Date string is required');
    }

    // Go time format examples:
    // "2006-01-02T15:04:05Z"
    // "2006-01-02T15:04:05.000Z"
    // "2006-01-02T15:04:05+07:00"
    
    const date = new Date(dateString);
    
    if (isNaN(date.getTime())) {
      // Try parsing common Go time formats manually
      const isoRegex = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?(?:Z|([+-]\d{2}):(\d{2}))$/;
      const match = dateString.match(isoRegex);
      
      if (match) {
        const [, year, month, day, hour, minute, second, millisecond = '0'] = match;
        const parsedDate = new Date(
          parseInt(year),
          parseInt(month) - 1, // Month is 0-indexed
          parseInt(day),
          parseInt(hour),
          parseInt(minute),
          parseInt(second),
          parseInt(millisecond.padEnd(3, '0'))
        );
        
        if (!isNaN(parsedDate.getTime())) {
          return parsedDate;
        }
      }
      
      throw new Error(`Invalid Go time format: ${dateString}`);
    }

    return date;
  }

  /**
   * Format Date object for API (ISO string)
   */
  formatDateForApi(date: Date): string {
    if (!date || isNaN(date.getTime())) {
      throw new Error('Valid date is required');
    }
    
    return date.toISOString();
  }

  /**
   * Parse API array data (handles PostgreSQL array format)
   */
  parseApiArray(arrayData: string[] | null): string[] {
    if (!arrayData || !Array.isArray(arrayData)) {
      return [];
    }

    return arrayData.filter(item => item && item.trim().length > 0);
  }

  /**
   * Format array for API (ensures proper format for PostgreSQL arrays)
   */
  formatArrayForApi(array: string[]): string[] {
    if (!Array.isArray(array)) {
      return [];
    }

    return array
      .filter(item => item && typeof item === 'string' && item.trim().length > 0)
      .map(item => item.trim());
  }

  /**
   * Parse PostgreSQL array string format to JavaScript array
   * Handles formats like: "{item1,item2,item3}" or "item1,item2,item3"
   */
  parsePostgreSQLArray(arrayString: string): string[] {
    if (!arrayString || typeof arrayString !== 'string') {
      return [];
    }

    // Remove curly braces if present
    let cleanString = arrayString.trim();
    if (cleanString.startsWith('{') && cleanString.endsWith('}')) {
      cleanString = cleanString.slice(1, -1);
    }

    if (!cleanString) {
      return [];
    }

    // Handle quoted items properly by parsing character by character
    const items: string[] = [];
    let currentItem = '';
    let inQuotes = false;
    let quoteChar = '';
    
    for (let i = 0; i < cleanString.length; i++) {
      const char = cleanString[i];
      
      if (!inQuotes && (char === '"' || char === "'")) {
        // Start of quoted string
        inQuotes = true;
        quoteChar = char;
      } else if (inQuotes && char === quoteChar) {
        // End of quoted string
        inQuotes = false;
        quoteChar = '';
      } else if (!inQuotes && char === ',') {
        // Item separator
        const trimmed = currentItem.trim();
        if (trimmed.length > 0) {
          items.push(trimmed);
        }
        currentItem = '';
      } else {
        // Regular character
        currentItem += char;
      }
    }
    
    // Add the last item
    const trimmed = currentItem.trim();
    if (trimmed.length > 0) {
      items.push(trimmed);
    }

    return items.filter(item => item.length > 0);
  }

  /**
   * Format JavaScript array to PostgreSQL array string format
   */
  formatPostgreSQLArray(array: string[]): string[] {
    if (!Array.isArray(array)) {
      return [];
    }

    return array
      .filter(item => item && typeof item === 'string' && item.trim().length > 0)
      .map(item => {
        const trimmed = item.trim();
        // Escape quotes and special characters if needed
        if (trimmed.includes(',') || trimmed.includes('"') || trimmed.includes("'")) {
          return `"${trimmed.replace(/"/g, '\\"')}"`;
        }
        return trimmed;
      });
  }

  /**
   * Validate service form data
   */
  validateServiceFormData(formData: ServiceFormData): string[] {
    const errors: string[] = [];

    if (!formData.service_name?.trim()) {
      errors.push('Service name is required');
    }

    if (!formData.service_code?.trim()) {
      errors.push('Service code is required');
    }

    if (formData.service_code && !/^[A-Z0-9_-]+$/i.test(formData.service_code)) {
      errors.push('Service code can only contain letters, numbers, hyphens, and underscores');
    }

    if (formData.status && !['Active', 'Inactive'].includes(formData.status)) {
      errors.push('Status must be either Active or Inactive');
    }

    return errors;
  }

  /**
   * Sanitize string input
   */
  sanitizeString(input: string | null | undefined): string | undefined {
    if (!input || typeof input !== 'string') {
      return undefined;
    }

    const trimmed = input.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
}

/**
 * Default data transformer instance
 */
export const dataTransformer = new DataTransformer();