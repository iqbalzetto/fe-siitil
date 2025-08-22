/**
 * Data Transformer Tests
 * Comprehensive tests for data transformation functionality
 */

import { DataTransformer } from '../dataTransformer';
import { Service, ServiceFormData, ServiceResponse } from '../../types';

describe('DataTransformer', () => {
  let transformer: DataTransformer;

  beforeEach(() => {
    transformer = new DataTransformer();
  });

  describe('Case Conversion Utilities', () => {
    describe('snakeToCamel', () => {
      it('should convert snake_case to camelCase', () => {
        expect(transformer.snakeToCamel('service_name')).toBe('serviceName');
        expect(transformer.snakeToCamel('sla_type')).toBe('slaType');
        expect(transformer.snakeToCamel('request_procedure')).toBe('requestProcedure');
        expect(transformer.snakeToCamel('created_at')).toBe('createdAt');
        expect(transformer.snakeToCamel('updated_at')).toBe('updatedAt');
      });

      it('should handle strings without underscores', () => {
        expect(transformer.snakeToCamel('name')).toBe('name');
        expect(transformer.snakeToCamel('id')).toBe('id');
        expect(transformer.snakeToCamel('status')).toBe('status');
      });

      it('should handle empty strings', () => {
        expect(transformer.snakeToCamel('')).toBe('');
      });

      it('should handle multiple underscores', () => {
        expect(transformer.snakeToCamel('very_long_field_name')).toBe('veryLongFieldName');
      });
    });

    describe('camelToSnake', () => {
      it('should convert camelCase to snake_case', () => {
        expect(transformer.camelToSnake('serviceName')).toBe('service_name');
        expect(transformer.camelToSnake('slaType')).toBe('sla_type');
        expect(transformer.camelToSnake('requestProcedure')).toBe('request_procedure');
        expect(transformer.camelToSnake('createdAt')).toBe('created_at');
        expect(transformer.camelToSnake('updatedAt')).toBe('updated_at');
      });

      it('should handle strings without capital letters', () => {
        expect(transformer.camelToSnake('name')).toBe('name');
        expect(transformer.camelToSnake('id')).toBe('id');
        expect(transformer.camelToSnake('status')).toBe('status');
      });

      it('should handle empty strings', () => {
        expect(transformer.camelToSnake('')).toBe('');
      });

      it('should handle multiple capital letters', () => {
        expect(transformer.camelToSnake('veryLongFieldName')).toBe('very_long_field_name');
      });
    });

    describe('transformObjectToCamelCase', () => {
      it('should transform object keys to camelCase', () => {
        const input = {
          service_name: 'Test Service',
          service_code: 'TS001',
          sla_type: 'Standard',
          created_at: '2023-01-01T00:00:00Z',
        };

        const result = transformer.transformObjectToCamelCase(input);

        expect(result).toEqual({
          serviceName: 'Test Service',
          serviceCode: 'TS001',
          slaType: 'Standard',
          createdAt: '2023-01-01T00:00:00Z',
        });
      });

      it('should handle nested objects', () => {
        const input = {
          service_info: {
            service_name: 'Test Service',
            service_owner: 'John Doe',
          },
          meta_data: {
            created_at: '2023-01-01T00:00:00Z',
            updated_at: '2023-01-02T00:00:00Z',
          },
        };

        const result = transformer.transformObjectToCamelCase(input);

        expect(result).toEqual({
          serviceInfo: {
            serviceName: 'Test Service',
            serviceOwner: 'John Doe',
          },
          metaData: {
            createdAt: '2023-01-01T00:00:00Z',
            updatedAt: '2023-01-02T00:00:00Z',
          },
        });
      });

      it('should handle arrays', () => {
        const input = {
          service_list: [
            { service_name: 'Service 1', service_code: 'S001' },
            { service_name: 'Service 2', service_code: 'S002' },
          ],
        };

        const result = transformer.transformObjectToCamelCase(input);

        expect(result).toEqual({
          serviceList: [
            { serviceName: 'Service 1', serviceCode: 'S001' },
            { serviceName: 'Service 2', serviceCode: 'S002' },
          ],
        });
      });

      it('should handle null and undefined values', () => {
        expect(transformer.transformObjectToCamelCase(null)).toBeNull();
        expect(transformer.transformObjectToCamelCase(undefined)).toBeUndefined();
      });

      it('should handle primitive values', () => {
        expect(transformer.transformObjectToCamelCase('string')).toBe('string');
        expect(transformer.transformObjectToCamelCase(123)).toBe(123);
        expect(transformer.transformObjectToCamelCase(true)).toBe(true);
      });
    });

    describe('transformObjectToSnakeCase', () => {
      it('should transform object keys to snake_case', () => {
        const input = {
          serviceName: 'Test Service',
          serviceCode: 'TS001',
          slaType: 'Standard',
          createdAt: '2023-01-01T00:00:00Z',
        };

        const result = transformer.transformObjectToSnakeCase(input);

        expect(result).toEqual({
          service_name: 'Test Service',
          service_code: 'TS001',
          sla_type: 'Standard',
          created_at: '2023-01-01T00:00:00Z',
        });
      });

      it('should handle nested objects', () => {
        const input = {
          serviceInfo: {
            serviceName: 'Test Service',
            serviceOwner: 'John Doe',
          },
          metaData: {
            createdAt: '2023-01-01T00:00:00Z',
            updatedAt: '2023-01-02T00:00:00Z',
          },
        };

        const result = transformer.transformObjectToSnakeCase(input);

        expect(result).toEqual({
          service_info: {
            service_name: 'Test Service',
            service_owner: 'John Doe',
          },
          meta_data: {
            created_at: '2023-01-01T00:00:00Z',
            updated_at: '2023-01-02T00:00:00Z',
          },
        });
      });

      it('should handle null and undefined values', () => {
        expect(transformer.transformObjectToSnakeCase(null)).toBeNull();
        expect(transformer.transformObjectToSnakeCase(undefined)).toBeUndefined();
      });
    });
  });

  describe('Date Transformations', () => {
    describe('parseApiDate', () => {
      it('should parse valid ISO date strings', () => {
        const dateString = '2023-01-01T12:00:00Z';
        const result = transformer.parseApiDate(dateString);
        
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2023);
        expect(result.getMonth()).toBe(0); // January is 0
        expect(result.getDate()).toBe(1);
      });

      it('should parse Go time format with timezone', () => {
        const dateString = '2023-01-01T12:00:00+07:00';
        const result = transformer.parseApiDate(dateString);
        
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2023);
      });

      it('should handle null and empty strings', () => {
        const result1 = transformer.parseApiDate(null);
        const result2 = transformer.parseApiDate('');
        
        expect(result1).toBeInstanceOf(Date);
        expect(result2).toBeInstanceOf(Date);
      });

      it('should handle invalid date strings gracefully', () => {
        const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
        
        const result = transformer.parseApiDate('invalid-date');
        
        expect(result).toBeInstanceOf(Date);
        expect(consoleSpy).toHaveBeenCalledWith('Invalid date string: invalid-date');
        
        consoleSpy.mockRestore();
      });
    });

    describe('parseGoTimeFormat', () => {
      it('should parse standard Go time format', () => {
        const dateString = '2023-01-01T12:00:00Z';
        const result = transformer.parseGoTimeFormat(dateString);
        
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2023);
        expect(result.getMonth()).toBe(0);
        expect(result.getDate()).toBe(1);
        // Use UTC methods to avoid timezone issues
        expect(result.getUTCHours()).toBe(12);
      });

      it('should parse Go time format with milliseconds', () => {
        const dateString = '2023-01-01T12:00:00.123Z';
        const result = transformer.parseGoTimeFormat(dateString);
        
        expect(result).toBeInstanceOf(Date);
        expect(result.getMilliseconds()).toBe(123);
      });

      it('should parse Go time format with timezone offset', () => {
        const dateString = '2023-01-01T12:00:00+07:00';
        const result = transformer.parseGoTimeFormat(dateString);
        
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2023);
      });

      it('should throw error for empty string', () => {
        expect(() => transformer.parseGoTimeFormat('')).toThrow('Date string is required');
      });

      it('should throw error for invalid format', () => {
        expect(() => transformer.parseGoTimeFormat('invalid-date')).toThrow('Invalid Go time format: invalid-date');
      });

      it('should handle manual parsing for edge cases', () => {
        // Test the manual parsing fallback
        const dateString = '2023-12-25T23:59:59.999Z';
        const result = transformer.parseGoTimeFormat(dateString);
        
        expect(result).toBeInstanceOf(Date);
        expect(result.getFullYear()).toBe(2023);
        expect(result.getMonth()).toBe(11); // December is 11
        // Use UTC methods to avoid timezone issues
        expect(result.getUTCDate()).toBe(25);
      });
    });

    describe('formatDateForApi', () => {
      it('should format Date to ISO string', () => {
        const date = new Date('2023-01-01T12:00:00Z');
        const result = transformer.formatDateForApi(date);
        
        expect(result).toBe('2023-01-01T12:00:00.000Z');
      });

      it('should throw error for invalid date', () => {
        const invalidDate = new Date('invalid');
        
        expect(() => transformer.formatDateForApi(invalidDate)).toThrow('Valid date is required');
      });

      it('should throw error for null date', () => {
        expect(() => transformer.formatDateForApi(null as any)).toThrow('Valid date is required');
      });
    });
  });

  describe('Array Transformations', () => {
    describe('parseApiArray', () => {
      it('should parse valid string array', () => {
        const input = ['item1', 'item2', 'item3'];
        const result = transformer.parseApiArray(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should filter out empty strings', () => {
        const input = ['item1', '', '  ', 'item2', null as any, 'item3'];
        const result = transformer.parseApiArray(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should handle null input', () => {
        const result = transformer.parseApiArray(null);
        
        expect(result).toEqual([]);
      });

      it('should handle non-array input', () => {
        const result = transformer.parseApiArray('not-an-array' as any);
        
        expect(result).toEqual([]);
      });
    });

    describe('formatArrayForApi', () => {
      it('should format valid string array', () => {
        const input = ['item1', 'item2', 'item3'];
        const result = transformer.formatArrayForApi(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should trim and filter items', () => {
        const input = ['  item1  ', '', '  ', 'item2', null as any, '  item3  '];
        const result = transformer.formatArrayForApi(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should handle non-array input', () => {
        const result = transformer.formatArrayForApi('not-an-array' as any);
        
        expect(result).toEqual([]);
      });

      it('should filter non-string items', () => {
        const input = ['item1', 123 as any, true as any, 'item2'];
        const result = transformer.formatArrayForApi(input);
        
        expect(result).toEqual(['item1', 'item2']);
      });
    });

    describe('parsePostgreSQLArray', () => {
      it('should parse PostgreSQL array format with braces', () => {
        const input = '{item1,item2,item3}';
        const result = transformer.parsePostgreSQLArray(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should parse comma-separated string without braces', () => {
        const input = 'item1,item2,item3';
        const result = transformer.parsePostgreSQLArray(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should handle quoted items', () => {
        const input = '{"item 1","item,2","item\'3"}';
        const result = transformer.parsePostgreSQLArray(input);
        
        expect(result).toEqual(['item 1', 'item,2', "item'3"]);
      });

      it('should handle single quoted items', () => {
        const input = "{'item 1','item,2','item\"3'}";
        const result = transformer.parsePostgreSQLArray(input);
        
        expect(result).toEqual(['item 1', 'item,2', 'item"3']);
      });

      it('should handle empty string', () => {
        const result = transformer.parsePostgreSQLArray('');
        
        expect(result).toEqual([]);
      });

      it('should handle empty braces', () => {
        const result = transformer.parsePostgreSQLArray('{}');
        
        expect(result).toEqual([]);
      });

      it('should handle null input', () => {
        const result = transformer.parsePostgreSQLArray(null as any);
        
        expect(result).toEqual([]);
      });

      it('should trim whitespace from items', () => {
        const input = '{ item1 , item2 , item3 }';
        const result = transformer.parsePostgreSQLArray(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });
    });

    describe('formatPostgreSQLArray', () => {
      it('should format simple string array', () => {
        const input = ['item1', 'item2', 'item3'];
        const result = transformer.formatPostgreSQLArray(input);
        
        expect(result).toEqual(['item1', 'item2', 'item3']);
      });

      it('should quote items with commas', () => {
        const input = ['item1', 'item,with,commas', 'item3'];
        const result = transformer.formatPostgreSQLArray(input);
        
        expect(result).toEqual(['item1', '"item,with,commas"', 'item3']);
      });

      it('should escape quotes in items', () => {
        const input = ['item1', 'item"with"quotes', 'item3'];
        const result = transformer.formatPostgreSQLArray(input);
        
        expect(result).toEqual(['item1', '"item\\"with\\"quotes"', 'item3']);
      });

      it('should handle mixed special characters', () => {
        const input = ['normal', 'item,with,commas', 'item"with"quotes', "item'with'apostrophes"];
        const result = transformer.formatPostgreSQLArray(input);
        
        expect(result).toEqual([
          'normal',
          '"item,with,commas"',
          '"item\\"with\\"quotes"',
          '"item\'with\'apostrophes"'
        ]);
      });

      it('should filter and trim items', () => {
        const input = ['  item1  ', '', '  ', 'item2', null as any];
        const result = transformer.formatPostgreSQLArray(input);
        
        expect(result).toEqual(['item1', 'item2']);
      });

      it('should handle non-array input', () => {
        const result = transformer.formatPostgreSQLArray('not-an-array' as any);
        
        expect(result).toEqual([]);
      });
    });
  });

  describe('Service Transformations', () => {
    describe('transformServiceFromApi', () => {
      it('should transform API response to Service interface', () => {
        const apiResponse: ServiceResponse = {
          id: 1,
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
          created_at: '2023-01-01T12:00:00Z',
          updated_at: '2023-01-02T12:00:00Z',
        };

        const result = transformer.transformServiceFromApi(apiResponse);

        expect(result).toEqual({
          id: 1,
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
          created_at: '2023-01-01T12:00:00Z',
          updated_at: '2023-01-02T12:00:00Z',
        });
      });

      it('should handle null values', () => {
        const apiResponse: ServiceResponse = {
          id: 1,
          service_name: 'Test Service',
          service_code: 'TS001',
          product: null,
          description: null,
          category: null,
          sla_type: null,
          service_owner: null,
          status: null,
          dependencies: [],
          request_procedure: null,
          updates: null,
          organization: null,
          created_at: '2023-01-01T12:00:00Z',
          updated_at: null,
        };

        const result = transformer.transformServiceFromApi(apiResponse);

        expect(result.product).toBeNull();
        expect(result.description).toBeNull();
        expect(result.updated_at).toBeNull();
        expect(result.dependencies).toEqual([]);
      });
    });

    describe('transformServiceToApi', () => {
      it('should transform form data to API request format', () => {
        const formData: ServiceFormData = {
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        };

        const result = transformer.transformServiceToApi(formData);

        expect(result).toEqual({
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        });
      });

      it('should trim strings and handle empty values', () => {
        const formData: ServiceFormData = {
          service_name: '  Test Service  ',
          service_code: '  TS001  ',
          product: '  ',
          description: '',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['  dep1  ', '', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        };

        const result = transformer.transformServiceToApi(formData);

        expect(result.service_name).toBe('Test Service');
        expect(result.service_code).toBe('TS001');
        expect(result.product).toBeUndefined();
        expect(result.description).toBeUndefined();
        expect(result.dependencies).toEqual(['dep1', 'dep2']);
      });
    });

    describe('transformServiceUpdateToApi', () => {
      it('should transform partial form data to update request', () => {
        const formData: Partial<ServiceFormData> = {
          service_name: 'Updated Service',
          description: 'Updated Description',
          status: 'Inactive',
        };

        const result = transformer.transformServiceUpdateToApi(formData);

        expect(result).toEqual({
          service_name: 'Updated Service',
          description: 'Updated Description',
          status: 'Inactive',
        });
      });

      it('should only include defined fields', () => {
        const formData: Partial<ServiceFormData> = {
          service_name: 'Updated Service',
          // Other fields are undefined
        };

        const result = transformer.transformServiceUpdateToApi(formData);

        expect(result).toEqual({
          service_name: 'Updated Service',
        });
        expect(result.description).toBeUndefined();
        expect(result.category).toBeUndefined();
      });

      it('should handle empty strings as undefined', () => {
        const formData: Partial<ServiceFormData> = {
          service_name: 'Updated Service',
          description: '',
          product: '  ',
        };

        const result = transformer.transformServiceUpdateToApi(formData);

        expect(result).toEqual({
          service_name: 'Updated Service',
          description: undefined,
          product: undefined,
        });
      });
    });

    describe('transformServiceToFormData', () => {
      it('should transform Service to form data format', () => {
        const service: Service = {
          id: 1,
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
          created_at: '2023-01-01T12:00:00Z',
          updated_at: '2023-01-02T12:00:00Z',
        };

        const result = transformer.transformServiceToFormData(service);

        expect(result).toEqual({
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        });
      });

      it('should handle null values with empty strings', () => {
        const service: Service = {
          id: 1,
          service_name: 'Test Service',
          service_code: 'TS001',
          product: null,
          description: null,
          category: null,
          sla_type: null,
          service_owner: null,
          status: null,
          dependencies: null as any,
          request_procedure: null,
          updates: null,
          organization: null,
          created_at: '2023-01-01T12:00:00Z',
          updated_at: null,
        };

        const result = transformer.transformServiceToFormData(service);

        expect(result.product).toBe('');
        expect(result.description).toBe('');
        expect(result.status).toBe('Active'); // Default value
        expect(result.dependencies).toEqual([]);
      });
    });
  });

  describe('Validation and Utilities', () => {
    describe('validateServiceFormData', () => {
      it('should pass validation for valid form data', () => {
        const validFormData: ServiceFormData = {
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        };

        const errors = transformer.validateServiceFormData(validFormData);
        
        expect(errors).toEqual([]);
      });

      it('should return errors for missing required fields', () => {
        const invalidFormData: ServiceFormData = {
          service_name: '',
          service_code: '',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        };

        const errors = transformer.validateServiceFormData(invalidFormData);
        
        expect(errors).toContain('Service name is required');
        expect(errors).toContain('Service code is required');
      });

      it('should validate service code format', () => {
        const invalidFormData: ServiceFormData = {
          service_name: 'Test Service',
          service_code: 'invalid code!',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'Active',
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        };

        const errors = transformer.validateServiceFormData(invalidFormData);
        
        expect(errors).toContain('Service code can only contain letters, numbers, hyphens, and underscores');
      });

      it('should validate status values', () => {
        const invalidFormData: ServiceFormData = {
          service_name: 'Test Service',
          service_code: 'TS001',
          product: 'Test Product',
          description: 'Test Description',
          category: 'Test Category',
          sla_type: 'Standard',
          service_owner: 'John Doe',
          status: 'InvalidStatus' as any,
          dependencies: ['dep1', 'dep2'],
          request_procedure: 'Test Procedure',
          updates: 'Test Updates',
          organization: 'Test Org',
        };

        const errors = transformer.validateServiceFormData(invalidFormData);
        
        expect(errors).toContain('Status must be either Active or Inactive');
      });
    });

    describe('sanitizeString', () => {
      it('should sanitize valid strings', () => {
        expect(transformer.sanitizeString('  test  ')).toBe('test');
        expect(transformer.sanitizeString('test')).toBe('test');
      });

      it('should return undefined for empty or whitespace strings', () => {
        expect(transformer.sanitizeString('')).toBeUndefined();
        expect(transformer.sanitizeString('  ')).toBeUndefined();
        expect(transformer.sanitizeString('\t\n')).toBeUndefined();
      });

      it('should return undefined for null or undefined input', () => {
        expect(transformer.sanitizeString(null)).toBeUndefined();
        expect(transformer.sanitizeString(undefined)).toBeUndefined();
      });

      it('should return undefined for non-string input', () => {
        expect(transformer.sanitizeString(123 as any)).toBeUndefined();
        expect(transformer.sanitizeString(true as any)).toBeUndefined();
        expect(transformer.sanitizeString({} as any)).toBeUndefined();
      });
    });
  });
});