/**
 * ServiceContext Tests
 * Tests for the updated ServiceContext with API integration
 */

import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ServiceProvider, useServices } from '../ServiceContext';
import { apiService } from '../../services/apiService';
import { Service, ServiceFormData } from '../../types';

// Mock the API service
vi.mock('../../services/apiService', () => ({
  apiService: {
    getAllServices: vi.fn(),
    createService: vi.fn(),
    updateService: vi.fn(),
    deleteService: vi.fn(),
  },
}));

const mockApiService = apiService as any;

// Test component that uses the context
const TestComponent: React.FC = () => {
  const {
    services,
    loading,
    error,
    addService,
    updateService,
    deleteService,
    getService,
    refreshServices,
    clearError,
    retryLastOperation,
  } = useServices();

  return (
    <div>
      <div data-testid="loading">{loading ? 'Loading' : 'Not Loading'}</div>
      <div data-testid="error">{error.hasError ? error.error?.message : 'No Error'}</div>
      <div data-testid="services-count">{services.length}</div>
      <button onClick={() => refreshServices()} data-testid="refresh-btn">
        Refresh
      </button>
      <button onClick={() => clearError()} data-testid="clear-error-btn">
        Clear Error
      </button>
      <button onClick={() => retryLastOperation()} data-testid="retry-btn">
        Retry
      </button>
    </div>
  );
};

const mockServices: Service[] = [
  {
    id: 1,
    service_name: 'Test Service 1',
    service_code: 'TS001',
    product: 'Test Product',
    description: 'Test Description',
    category: 'Test Category',
    sla_type: 'Standard',
    service_owner: 'Test Owner',
    status: 'Active',
    dependencies: ['Dependency 1'],
    request_procedure: 'Test Procedure',
    updates: 'Test Updates',
    organization: 'Test Org',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    service_name: 'Test Service 2',
    service_code: 'TS002',
    product: 'Test Product 2',
    description: 'Test Description 2',
    category: 'Test Category 2',
    sla_type: 'Priority',
    service_owner: 'Test Owner 2',
    status: 'Inactive',
    dependencies: ['Dependency 2'],
    request_procedure: 'Test Procedure 2',
    updates: 'Test Updates 2',
    organization: 'Test Org 2',
    created_at: '2024-01-02T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z',
  },
];

describe('ServiceContext', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  it('should load services on mount', async () => {
    mockApiService.getAllServices.mockResolvedValue(mockServices);

    render(
      <ServiceProvider>
        <TestComponent />
      </ServiceProvider>
    );

    // Initially loading
    expect(screen.getByTestId('loading')).toHaveTextContent('Loading');
    expect(screen.getByTestId('services-count')).toHaveTextContent('0');

    // Wait for services to load
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
    });

    expect(screen.getByTestId('services-count')).toHaveTextContent('2');
    expect(screen.getByTestId('error')).toHaveTextContent('No Error');
    expect(mockApiService.getAllServices).toHaveBeenCalledTimes(1);
  });

  it('should handle API errors during service loading', async () => {
    const errorMessage = 'Network error';
    mockApiService.getAllServices.mockRejectedValue(new Error(errorMessage));

    render(
      <ServiceProvider>
        <TestComponent />
      </ServiceProvider>
    );

    // Wait for error to be set
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
    });

    expect(screen.getByTestId('error')).toHaveTextContent('Network error');
    expect(screen.getByTestId('services-count')).toHaveTextContent('0');
  });

  it('should refresh services when refreshServices is called', async () => {
    mockApiService.getAllServices.mockResolvedValue(mockServices);

    render(
      <ServiceProvider>
        <TestComponent />
      </ServiceProvider>
    );

    // Wait for initial load
    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
    });

    // Clear the mock and set up new data
    mockApiService.getAllServices.mockClear();
    const newServices = [...mockServices, {
      id: 3,
      service_name: 'Test Service 3',
      service_code: 'TS003',
      product: 'Test Product 3',
      description: 'Test Description 3',
      category: 'Test Category 3',
      sla_type: 'Critical',
      service_owner: 'Test Owner 3',
      status: 'Active',
      dependencies: ['Dependency 3'],
      request_procedure: 'Test Procedure 3',
      updates: 'Test Updates 3',
      organization: 'Test Org 3',
      created_at: '2024-01-03T00:00:00Z',
      updated_at: '2024-01-03T00:00:00Z',
    }];
    mockApiService.getAllServices.mockResolvedValue(newServices);

    // Click refresh button
    act(() => {
      screen.getByTestId('refresh-btn').click();
    });

    // Wait for refresh to complete
    await waitFor(() => {
      expect(screen.getByTestId('services-count')).toHaveTextContent('3');
    });

    expect(mockApiService.getAllServices).toHaveBeenCalledTimes(1);
  });

  it('should clear error when clearError is called', async () => {
    mockApiService.getAllServices.mockRejectedValue(new Error('Network error'));

    render(
      <ServiceProvider>
        <TestComponent />
      </ServiceProvider>
    );

    // Wait for error to be set
    await waitFor(() => {
      expect(screen.getByTestId('error')).not.toHaveTextContent('No Error');
    });

    // Clear error
    act(() => {
      screen.getByTestId('clear-error-btn').click();
    });

    expect(screen.getByTestId('error')).toHaveTextContent('No Error');
  });

  it('should retry last operation when retryLastOperation is called', async () => {
    // First call fails
    mockApiService.getAllServices.mockRejectedValueOnce(new Error('Network error'));
    // Second call succeeds
    mockApiService.getAllServices.mockResolvedValueOnce(mockServices);

    render(
      <ServiceProvider>
        <TestComponent />
      </ServiceProvider>
    );

    // Wait for error to be set
    await waitFor(() => {
      expect(screen.getByTestId('error')).not.toHaveTextContent('No Error');
    });

    // Retry operation
    act(() => {
      screen.getByTestId('retry-btn').click();
    });

    // Wait for retry to complete
    await waitFor(() => {
      expect(screen.getByTestId('services-count')).toHaveTextContent('2');
    });

    expect(screen.getByTestId('error')).toHaveTextContent('No Error');
    expect(mockApiService.getAllServices).toHaveBeenCalledTimes(2);
  });

  it('should throw error when used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useServices must be used within a ServiceProvider');

    consoleSpy.mockRestore();
  });
});