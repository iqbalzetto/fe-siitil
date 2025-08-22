import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import ServiceForm from '../ServiceForm';
import { ServiceProvider } from '../../context/ServiceContext';
import { ToastProvider } from '../ToastContainer';

// Mock the API service
vi.mock('../../services/apiService', () => ({
  apiService: {
    createService: vi.fn(),
    updateService: vi.fn(),
    getServiceById: vi.fn(),
  },
}));

// Mock react-router-dom hooks
const mockNavigate = vi.fn();
const mockUseParams = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockUseParams(),
  };
});

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <BrowserRouter>
    <ToastProvider>
      <ServiceProvider>
        {children}
      </ServiceProvider>
    </ToastProvider>
  </BrowserRouter>
);

describe('ServiceForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseParams.mockReturnValue({});
  });

  it('renders create form correctly', () => {
    render(
      <TestWrapper>
        <ServiceForm />
      </TestWrapper>
    );

    expect(screen.getByText('Add New Service')).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Name/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Code/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Product/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Description/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Category/)).toBeInTheDocument();
    expect(screen.getByLabelText(/SLA Type/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Owner/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Request Procedure/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create Service/ })).toBeInTheDocument();
  });

  it('renders edit form correctly', () => {
    mockUseParams.mockReturnValue({ id: '1' });

    render(
      <TestWrapper>
        <ServiceForm />
      </TestWrapper>
    );

    expect(screen.getByText('Edit Service')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Update Service/ })).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    render(
      <TestWrapper>
        <ServiceForm />
      </TestWrapper>
    );

    const submitButton = screen.getByRole('button', { name: /Create Service/ });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Service name is required')).toBeInTheDocument();
      expect(screen.getByText('Service code is required')).toBeInTheDocument();
      expect(screen.getByText('Product is required')).toBeInTheDocument();
      expect(screen.getByText('Description is required')).toBeInTheDocument();
      expect(screen.getByText('Category is required')).toBeInTheDocument();
      expect(screen.getByText('SLA type is required')).toBeInTheDocument();
      expect(screen.getByText('Service owner is required')).toBeInTheDocument();
      expect(screen.getByText('Request procedure is required')).toBeInTheDocument();
    });
  });

  it('fills form fields correctly', () => {
    render(
      <TestWrapper>
        <ServiceForm />
      </TestWrapper>
    );

    const serviceNameInput = screen.getByLabelText(/Service Name/) as HTMLInputElement;
    const serviceCodeInput = screen.getByLabelText(/Service Code/) as HTMLInputElement;
    const descriptionInput = screen.getByLabelText(/Description/) as HTMLTextAreaElement;

    fireEvent.change(serviceNameInput, { target: { value: 'Test Service' } });
    fireEvent.change(serviceCodeInput, { target: { value: 'TEST001' } });
    fireEvent.change(descriptionInput, { target: { value: 'Test description' } });

    expect(serviceNameInput.value).toBe('Test Service');
    expect(serviceCodeInput.value).toBe('TEST001');
    expect(descriptionInput.value).toBe('Test description');
  });

  it('shows loading state during form submission', async () => {
    render(
      <TestWrapper>
        <ServiceForm />
      </TestWrapper>
    );

    // Fill required fields
    fireEvent.change(screen.getByLabelText(/Service Name/), { target: { value: 'Test Service' } });
    fireEvent.change(screen.getByLabelText(/Service Code/), { target: { value: 'TEST001' } });
    fireEvent.change(screen.getByLabelText(/Description/), { target: { value: 'Test description' } });
    fireEvent.change(screen.getByLabelText(/Request Procedure/), { target: { value: 'Test procedure' } });

    // Select required dropdowns
    fireEvent.change(screen.getByLabelText(/Product/), { target: { value: 'HR Portal' } });
    fireEvent.change(screen.getByLabelText(/Category/), { target: { value: 'End-User Support' } });
    fireEvent.change(screen.getByLabelText(/SLA Type/), { target: { value: 'Standard' } });
    fireEvent.change(screen.getByLabelText(/Service Owner/), { target: { value: 'IT Support Team' } });

    const submitButton = screen.getByRole('button', { name: /Create Service/ });
    fireEvent.click(submitButton);

    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText('Creating...')).toBeInTheDocument();
    });
  });

  it('handles cancel button correctly', () => {
    render(
      <TestWrapper>
        <ServiceForm />
      </TestWrapper>
    );

    const cancelButton = screen.getByRole('button', { name: /Cancel/ });
    fireEvent.click(cancelButton);

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
});