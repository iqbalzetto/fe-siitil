import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import ServiceCatalogList from '../ServiceCatalogList';
import { useServices } from '../../context/ServiceContext';
import { apiService } from '../../services/apiService';
import { Service } from '../../types';

// Mock the context
vi.mock('../../context/ServiceContext');
vi.mock('../../services/apiService');

const mockServices: Service[] = [
  {
    id: 1,
    service_name: 'Test Service 1',
    service_code: 'TS001',
    product: 'Test Product',
    description: 'Test Description 1',
    category: 'Test Category',
    sla_type: 'Standard',
    service_owner: 'Test Owner',
    status: 'Active',
    dependencies: [],
    request_procedure: 'Test Procedure',
    updates: null,
    organization: 'Test Org',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-02T00:00:00Z',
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
    dependencies: [],
    request_procedure: 'Test Procedure 2',
    updates: null,
    organization: 'Test Org 2',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: null,
  },
];

const mockMasterData = {
  products: ['Test Product', 'Test Product 2'],
  categories: ['Test Category', 'Test Category 2'],
  slaTypes: ['Standard', 'Priority', 'Critical'],
  serviceOwners: ['Test Owner', 'Test Owner 2'],
  users: [],
  productList: [],
};

const mockUseServices = {
  services: mockServices,
  loading: false,
  error: { hasError: false, error: null },
  masterData: mockMasterData,
  clearError: vi.fn(),
  retryLastOperation: vi.fn(),
};

describe('ServiceCatalogList', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (useServices as any).mockReturnValue(mockUseServices);
    (apiService.searchServices as any).mockResolvedValue(mockServices);
    (apiService.getServicesByCategory as any).mockResolvedValue(mockServices);
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <ServiceCatalogList />
      </BrowserRouter>
    );
  };

  it('renders service catalog list with services', () => {
    renderComponent();
    
    expect(screen.getByText('Service Catalog')).toBeInTheDocument();
    expect(screen.getByText('Test Service 1')).toBeInTheDocument();
    expect(screen.getByText('Test Service 2')).toBeInTheDocument();
  });

  it('displays loading state', () => {
    (useServices as any).mockReturnValue({
      ...mockUseServices,
      loading: true,
    });

    renderComponent();
    
    expect(screen.getByText('Loading services...')).toBeInTheDocument();
  });

  it('displays error state', () => {
    const mockError = {
      type: 'network' as const,
      message: 'Network error',
    };

    (useServices as any).mockReturnValue({
      ...mockUseServices,
      error: { hasError: true, error: mockError },
    });

    renderComponent();
    
    expect(screen.getByText('Connection Error')).toBeInTheDocument();
  });

  it('handles search functionality', async () => {
    renderComponent();
    
    const searchInput = screen.getByPlaceholderText('Search services...');
    fireEvent.change(searchInput, { target: { value: 'Test Service 1' } });

    await waitFor(() => {
      expect(apiService.searchServices).toHaveBeenCalledWith({
        query: 'Test Service 1',
      });
    });
  });

  it('handles category filtering', async () => {
    renderComponent();
    
    const categorySelect = screen.getByDisplayValue('All Categories');
    fireEvent.change(categorySelect, { target: { value: 'Test Category' } });

    await waitFor(() => {
      expect(apiService.getServicesByCategory).toHaveBeenCalledWith('Test Category');
    });
  });

  it('displays empty state when no services found', () => {
    (useServices as any).mockReturnValue({
      ...mockUseServices,
      services: [],
    });

    renderComponent();
    
    expect(screen.getByText('No services available')).toBeInTheDocument();
  });

  it('clears filters when clear button is clicked', () => {
    renderComponent();
    
    const searchInput = screen.getByPlaceholderText('Search services...');
    fireEvent.change(searchInput, { target: { value: 'test' } });
    
    const clearButton = screen.getByText('Clear all filters');
    fireEvent.click(clearButton);
    
    expect(searchInput).toHaveValue('');
  });
});