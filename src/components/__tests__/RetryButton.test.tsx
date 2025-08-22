import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import RetryButton from '../RetryButton';
import { ApiError } from '../../services/errors';

describe('RetryButton', () => {
  const mockOnRetry = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders retry button with default text', () => {
    render(<RetryButton onRetry={mockOnRetry} />);
    expect(screen.getByText('Try Again')).toBeInTheDocument();
  });

  it('calls onRetry when clicked', () => {
    render(<RetryButton onRetry={mockOnRetry} />);
    fireEvent.click(screen.getByText('Try Again'));
    expect(mockOnRetry).toHaveBeenCalledTimes(1);
  });

  it('shows loading state when isLoading is true', () => {
    render(<RetryButton onRetry={mockOnRetry} isLoading={true} />);
    expect(screen.getByText('Retrying...')).toBeInTheDocument();
  });

  it('is disabled when isLoading is true', () => {
    render(<RetryButton onRetry={mockOnRetry} isLoading={true} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('is disabled when disabled prop is true', () => {
    render(<RetryButton onRetry={mockOnRetry} disabled={true} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('does not call onRetry when disabled', () => {
    render(<RetryButton onRetry={mockOnRetry} disabled={true} />);
    fireEvent.click(screen.getByRole('button'));
    expect(mockOnRetry).not.toHaveBeenCalled();
  });

  it('renders with primary variant styling by default', () => {
    render(<RetryButton onRetry={mockOnRetry} />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-blue-600');
  });

  it('renders with secondary variant styling', () => {
    render(<RetryButton onRetry={mockOnRetry} variant="secondary" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-gray-600');
  });

  it('renders with outline variant styling', () => {
    render(<RetryButton onRetry={mockOnRetry} variant="outline" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-transparent');
  });

  it('renders with small size', () => {
    render(<RetryButton onRetry={mockOnRetry} size="sm" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('px-3', 'py-1.5', 'text-sm');
  });

  it('renders with medium size by default', () => {
    render(<RetryButton onRetry={mockOnRetry} />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('px-4', 'py-2', 'text-sm');
  });

  it('renders with large size', () => {
    render(<RetryButton onRetry={mockOnRetry} size="lg" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('px-6', 'py-3', 'text-base');
  });

  it('applies custom className', () => {
    render(<RetryButton onRetry={mockOnRetry} className="custom-class" />);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('custom-class');
  });

  it('shows spinning icon when loading', () => {
    render(<RetryButton onRetry={mockOnRetry} isLoading={true} />);
    const icon = document.querySelector('.animate-spin');
    expect(icon).toBeInTheDocument();
  });

  it('shows static icon when not loading', () => {
    render(<RetryButton onRetry={mockOnRetry} isLoading={false} />);
    const icon = document.querySelector('.animate-spin');
    expect(icon).not.toBeInTheDocument();
  });

  it('accepts ApiError prop without affecting functionality', () => {
    const error: ApiError = {
      type: 'network',
      message: 'Network error',
    };
    render(<RetryButton onRetry={mockOnRetry} error={error} />);
    fireEvent.click(screen.getByText('Try Again'));
    expect(mockOnRetry).toHaveBeenCalledTimes(1);
  });
});