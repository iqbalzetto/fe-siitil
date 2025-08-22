import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import Toast from '../Toast';

describe('Toast', () => {
  const mockOnClose = vi.fn();
  const defaultProps = {
    id: 'test-toast',
    type: 'success' as const,
    message: 'Test message',
    onClose: mockOnClose,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders toast with correct message', () => {
    render(<Toast {...defaultProps} />);
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });

  it('renders success toast with correct styling', () => {
    render(<Toast {...defaultProps} type="success" />);
    const toast = screen.getByText('Test message').closest('div')?.parentElement;
    expect(toast).toHaveClass('bg-green-50', 'border-green-200', 'text-green-800');
  });

  it('renders error toast with correct styling', () => {
    render(<Toast {...defaultProps} type="error" />);
    const toast = screen.getByText('Test message').closest('div')?.parentElement;
    expect(toast).toHaveClass('bg-red-50', 'border-red-200', 'text-red-800');
  });

  it('renders warning toast with correct styling', () => {
    render(<Toast {...defaultProps} type="warning" />);
    const toast = screen.getByText('Test message').closest('div')?.parentElement;
    expect(toast).toHaveClass('bg-yellow-50', 'border-yellow-200', 'text-yellow-800');
  });

  it('renders info toast with correct styling', () => {
    render(<Toast {...defaultProps} type="info" />);
    const toast = screen.getByText('Test message').closest('div')?.parentElement;
    expect(toast).toHaveClass('bg-blue-50', 'border-blue-200', 'text-blue-800');
  });

  it('calls onClose when close button is clicked', () => {
    render(<Toast {...defaultProps} />);
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    
    // Should start fade out animation
    expect(mockOnClose).not.toHaveBeenCalled();
    
    // After animation delay
    vi.advanceTimersByTime(300);
    expect(mockOnClose).toHaveBeenCalledWith('test-toast');
  });

  it('auto-closes after duration', async () => {
    render(<Toast {...defaultProps} duration={1000} />);
    
    // Should not close immediately
    expect(mockOnClose).not.toHaveBeenCalled();
    
    // Should start closing after duration
    vi.advanceTimersByTime(1000);
    
    // Should call onClose after fade animation
    vi.advanceTimersByTime(300);
    expect(mockOnClose).toHaveBeenCalledWith('test-toast');
  });

  it('uses default duration when not specified', () => {
    render(<Toast {...defaultProps} />);
    
    // Should not close before default duration (5000ms)
    vi.advanceTimersByTime(4999);
    expect(mockOnClose).not.toHaveBeenCalled();
    
    // Should start closing after default duration
    vi.advanceTimersByTime(1);
    vi.advanceTimersByTime(300);
    expect(mockOnClose).toHaveBeenCalledWith('test-toast');
  });

  it('renders correct icons for each type', () => {
    const { rerender } = render(<Toast {...defaultProps} type="success" />);
    expect(document.querySelector('svg')).toBeInTheDocument();

    rerender(<Toast {...defaultProps} type="error" />);
    expect(document.querySelector('svg')).toBeInTheDocument();

    rerender(<Toast {...defaultProps} type="warning" />);
    expect(document.querySelector('svg')).toBeInTheDocument();

    rerender(<Toast {...defaultProps} type="info" />);
    expect(document.querySelector('svg')).toBeInTheDocument();
  });
});