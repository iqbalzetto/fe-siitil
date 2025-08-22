/**
 * Data Transformer Integration Tests
 * Tests the data transformer with realistic service data scenarios
 */

import { DataTransformer } from '../dataTransformer';
import { Service, ServiceFormData, ServiceResponse } from '../../types';

describe('DataTransformer Integration', () => {
  let transformer: DataTransformer;

  beforeEach(() => {
    transformer = new DataTransformer();
  });

  describe('Real-world Service Data Transformation', () => {
    it('should handle complete service lifecycle transformation', () => {
      // Simulate API response from Go backend
      const apiResponse: ServiceResponse = {
        id: 1,
        service_name: 'Email Service',
        service_code: 'EMAIL_001',
        product: 'Communication Suite',
        description: 'Enterprise email service with advanced features',
        category: 'Communication',
        sla_type: 'Premium',
        service_owner: 'IT Operations Team',
        status: 'Active',
        dependencies: ['LDAP_AUTH', 'STORAGE_SVC', 'BACKUP_SVC'],
        request_procedure: 'Submit request through service portal',
        updates: 'Monthly security patches and feature updates',
        organization: 'IT Department',
        created_at: '2023-01-15T10:30:00Z',
        updated_at: '2023-12-01T14:45:30Z',
      };

      // Transform API response to frontend Service
      const service = transformer.transformServiceFromApi(apiResponse);

      expect(service).toEqual({
        id: 1,
        service_name: 'Email Service',
        service_code: 'EMAIL_001',
        product: 'Communication Suite',
        description: 'Enterprise email service with advanced features',
        category: 'Communication',
        sla_type: 'Premium',
        service_owner: 'IT Operations Team',
        status: 'Active',
        dependencies: ['LDAP_AUTH', 'STORAGE_SVC', 'BACKUP_SVC'],
        request_procedure: 'Submit request through service portal',
        updates: 'Monthly security patches and feature updates',
        organization: 'IT Department',
        created_at: '2023-01-15T10:30:00Z',
        updated_at: '2023-12-01T14:45:30Z',
      });

      // Transform Service to form data for editing
      const formData = transformer.transformServiceToFormData(service);

      expect(formData).toEqual({
        service_name: 'Email Service',
        service_code: 'EMAIL_001',
        product: 'Communication Suite',
        description: 'Enterprise email service with advanced features',
        category: 'Communication',
        sla_type: 'Premium',
        service_owner: 'IT Operations Team',
        status: 'Active',
        dependencies: ['LDAP_AUTH', 'STORAGE_SVC', 'BACKUP_SVC'],
        request_procedure: 'Submit request through service portal',
        updates: 'Monthly security patches and feature updates',
        organization: 'IT Department',
      });

      // Modify form data and transform back to API format
      const updatedFormData: Partial<ServiceFormData> = {
        ...formData,
        description: 'Updated enterprise email service with enhanced security',
        status: 'Inactive',
        dependencies: ['LDAP_AUTH', 'STORAGE_SVC', 'BACKUP_SVC', 'MONITORING_SVC'],
      };

      const updateRequest = transformer.transformServiceUpdateToApi(updatedFormData);

      expect(updateRequest).toEqual({
        service_name: 'Email Service',
        service_code: 'EMAIL_001',
        product: 'Communication Suite',
        description: 'Updated enterprise email service with enhanced security',
        category: 'Communication',
        sla_type: 'Premium',
        service_owner: 'IT Operations Team',
        status: 'Inactive',
        dependencies: ['LDAP_AUTH', 'STORAGE_SVC', 'BACKUP_SVC', 'MONITORING_SVC'],
        request_procedure: 'Submit request through service portal',
        updates: 'Monthly security patches and feature updates',
        organization: 'IT Department',
      });
    });

    it('should handle PostgreSQL array formats from real backend', () => {
      // Test various PostgreSQL array formats that might come from the backend
      const testCases = [
        {
          input: '{service1,service2,service3}',
          expected: ['service1', 'service2', 'service3'],
        },
        {
          input: '{"Service with spaces","Service,with,commas","Service\'with\'quotes"}',
          expected: ['Service with spaces', 'Service,with,commas', "Service'with'quotes"],
        },
        {
          input: '{LDAP_AUTH,STORAGE_SVC,BACKUP_SVC}',
          expected: ['LDAP_AUTH', 'STORAGE_SVC', 'BACKUP_SVC'],
        },
        {
          input: '{}',
          expected: [],
        },
        {
          input: '',
          expected: [],
        },
      ];

      testCases.forEach(({ input, expected }) => {
        const result = transformer.parsePostgreSQLArray(input);
        expect(result).toEqual(expected);
      });
    });

    it('should handle Go time formats from real backend', () => {
      const testCases = [
        {
          input: '2023-01-15T10:30:00Z',
          expectedYear: 2023,
          expectedMonth: 0, // January
          expectedDate: 15,
        },
        {
          input: '2023-12-01T14:45:30.123Z',
          expectedYear: 2023,
          expectedMonth: 11, // December
          expectedDate: 1,
        },
        {
          input: '2023-06-15T08:00:00+07:00',
          expectedYear: 2023,
          expectedMonth: 5, // June
          expectedDate: 15,
        },
      ];

      testCases.forEach(({ input, expectedYear, expectedMonth, expectedDate }) => {
        const result = transformer.parseGoTimeFormat(input);
        expect(result.getFullYear()).toBe(expectedYear);
        expect(result.getMonth()).toBe(expectedMonth);
        expect(result.getUTCDate()).toBe(expectedDate);
      });
    });

    it('should handle edge cases and null values gracefully', () => {
      // Test with minimal service data (nulls and empty arrays)
      const minimalApiResponse: ServiceResponse = {
        id: 2,
        service_name: 'Basic Service',
        service_code: 'BASIC_001',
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
        created_at: '2023-01-01T00:00:00Z',
        updated_at: null,
      };

      const service = transformer.transformServiceFromApi(minimalApiResponse);
      const formData = transformer.transformServiceToFormData(service);

      expect(formData.service_name).toBe('Basic Service');
      expect(formData.service_code).toBe('BASIC_001');
      expect(formData.product).toBe('');
      expect(formData.description).toBe('');
      expect(formData.status).toBe('Active'); // Default value
      expect(formData.dependencies).toEqual([]);
    });

    it('should validate form data correctly', () => {
      const validFormData: ServiceFormData = {
        service_name: 'Test Service',
        service_code: 'TEST_001',
        product: 'Test Product',
        description: 'Test Description',
        category: 'Test',
        sla_type: 'Standard',
        service_owner: 'Test Owner',
        status: 'Active',
        dependencies: ['DEP1', 'DEP2'],
        request_procedure: 'Test Procedure',
        updates: 'Test Updates',
        organization: 'Test Org',
      };

      const errors = transformer.validateServiceFormData(validFormData);
      expect(errors).toEqual([]);

      // Test invalid data
      const invalidFormData: ServiceFormData = {
        ...validFormData,
        service_name: '',
        service_code: 'invalid code!',
        status: 'InvalidStatus' as any,
      };

      const validationErrors = transformer.validateServiceFormData(invalidFormData);
      expect(validationErrors).toContain('Service name is required');
      expect(validationErrors).toContain('Service code can only contain letters, numbers, hyphens, and underscores');
      expect(validationErrors).toContain('Status must be either Active or Inactive');
    });
  });

  describe('Case Conversion in Real Scenarios', () => {
    it('should handle complex nested objects with mixed case', () => {
      const complexObject = {
        service_info: {
          service_name: 'Complex Service',
          service_owner: 'John Doe',
          sla_details: {
            response_time: '2 hours',
            availability_target: '99.9%',
          },
        },
        meta_data: {
          created_at: '2023-01-01T00:00:00Z',
          updated_at: '2023-01-02T00:00:00Z',
          change_history: [
            {
              change_date: '2023-01-01T00:00:00Z',
              change_type: 'CREATE',
              changed_by: 'admin',
            },
          ],
        },
      };

      const camelCaseResult = transformer.transformObjectToCamelCase(complexObject);

      expect(camelCaseResult).toEqual({
        serviceInfo: {
          serviceName: 'Complex Service',
          serviceOwner: 'John Doe',
          slaDetails: {
            responseTime: '2 hours',
            availabilityTarget: '99.9%',
          },
        },
        metaData: {
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-02T00:00:00Z',
          changeHistory: [
            {
              changeDate: '2023-01-01T00:00:00Z',
              changeType: 'CREATE',
              changedBy: 'admin',
            },
          ],
        },
      });

      // Convert back to snake_case
      const snakeCaseResult = transformer.transformObjectToSnakeCase(camelCaseResult);
      expect(snakeCaseResult).toEqual(complexObject);
    });
  });
});