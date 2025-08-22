import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import ErrorDisplay from '../ErrorDisplay';
import { ApiError } from '../../services/errors';

describe('ErrorDisplay', () => {
  const mockOnRetry = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const networkError: ApiError = {
    type: 'network',
    message: 'Network connection failed',
  };

  const validationError: ApiError = {
    type: 'validation',
    message: 'Validation failed',
    statusCode: 400,
    details: {
      name: 'Name is required',
      email: 'Invalid email format',
    },
  };

  const serverError: ApiError = {
    type: 'server',
    message: 'Internal server error',
    statusCode: 500,
  };

  const timeoutError: ApiError = {
    type: 'timeout',
    message: 'Request timed out',
  };

  it('renders network error with correct title and message', () => {
    render(<ErrorDisplay error={networkError} />);
    expect(screen.getByText('Connection Error')).toBeInTheDocument();
    expect(screen.getByText(/Connection failed/)).toBeInTheDocument();
  });

  it('renders validation error with correct title and message', () => {
    render(<ErrorDisplay error={validationError} />);
    expect(screen.getByText('Validation Error')).toBeInTheDocument();
    expect(screen.getByText('Validation failed')).toBeInTheDocument();
  });

  it('renders server error with correct title and message', () => {
    render(<ErrorDisplay error={serverError} />);
    expect(screen.getByText('Server Error')).toBeInTheDocument();
    expect(screen.getByText(/Server error/)).toBeInTheDocument();
  });

  it('renders timeout error with correct title and message', () => {
    render(<ErrorDisplay error={timeoutError} />);
    expect(screen.getByText('Request Timeout')).toBeInTheDocument();
    expect(screen.getByText(/Request timed out/)).toBeInTheDocument();
  });

  it('shows validation details when available', () => {
    render(<ErrorDisplay error={validationError} />);
    expect(screen.getByText('Details:')).toBeInTheDocument();
    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Invalid email format')).toBeInTheDocument();
  });

  it('shows status code when available', () => {
    render(<ErrorDisplay error={serverError} />);
    expect(screen.getByText('Status Code: 500')).toBeInTheDocument();
  });

  it('shows retry button for retryable errors', () => {
    render(<ErrorDisplay error={networkError} onRetry={mockOnRetry} />);
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('does not show retry button when showRetry is false', () => {
    render(<ErrorDisplay error={networkError} onRetry={mockOnRetry} showRetry={false} />);
    expect(screen.queryByText('Try Again')).not.toBeInTheDocument();
  });

  it('calls onRetry when retry button is clicked', () => {
    render(<ErrorDisplay error={networkError} onRetry={mockOnRetry} />);
    fireEvent.click(screen.getByText('Try Again'));
    expect(mockOnRetry).toHaveBeenCalledTimes(1);
  });

  it('shows loading state on retry button when isRetrying is true', () => {
    render(<ErrorDisplay error={networkError} onRetry={mockOnRetry} isRetrying={true} />);
    expect(screen.getByText('Retrying...')).toBeInTheDocument();
  });

  it('renders inline variant correctly', () => {
    render(<ErrorDisplay error={networkError} variant="inline" />);
    const container = screen.getByText(/Connection failed/).closest('div');
    expect(container).toHaveClass('flex', 'items-center', 'space-x-2', 'text-red-600');
  });

  it('renders banner variant correctly', () => {
    render(<ErrorDisplay error={networkError} variant="banner" />);
    const container = screen.getByText('Connection Error').closest('div')?.parentElement?.parentElement;
    expect(container).toHaveClass('bg-red-50', 'border', 'border-red-200', 'rounded-md', 'p-4');
  });

  it('renders card variant correctly by default', () => {
    render(<ErrorDisplay error={networkError} />);
    const container = screen.getByText('Connection Error').closest('div')?.parentElement?.parentElement;
    expect(container).toHaveClass('bg-red-50', 'border', 'border-red-200', 'rounded-lg', 'p-6', 'shadow-sm');
  });

  it('applies custom className', () => {
    render(<ErrorDisplay error={networkError} className="custom-class" />);
    const container = screen.getByText('Connection Error').closest('div')?.parentElement?.parentElement;
    expect(container).toHaveClass('custom-class');
  });

  it('shows retry button in inline variant when retryable', () => {
    render(<ErrorDisplay error={networkError} onRetry={mockOnRetry} variant="inline" />);
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('does not show retry button for non-retryable errors', () => {
    const nonRetryableError: ApiError = {
      type: 'server',
      message: 'Not implemented',
      statusCode: 501,
    };
    render(<ErrorDisplay error={nonRetryableError} onRetry={mockOnRetry} />);
    expect(screen.queryByText('Try Again')).not.toBeInTheDocument();
  });
});