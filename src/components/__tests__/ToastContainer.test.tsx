import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { vi } from 'vitest';
import { ToastProvider, useToast } from '../ToastContainer';

// Test component that uses the toast context
const TestComponent: React.FC = () => {
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  return (
    <div>
      <button onClick={() => showSuccess('Success message')}>Show Success</button>
      <button onClick={() => showError('Error message')}>Show Error</button>
      <button onClick={() => showWarning('Warning message')}>Show Warning</button>
      <button onClick={() => showInfo('Info message')}>Show Info</button>
    </div>
  );
};

describe('ToastContainer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('throws error when useToast is used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    
    expect(() => {
      render(<TestComponent />);
    }).toThrow('useToast must be used within a ToastProvider');
    
    consoleSpy.mockRestore();
  });

  it('provides toast context to children', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    expect(screen.getByText('Show Success')).toBeInTheDocument();
    expect(screen.getByText('Show Error')).toBeInTheDocument();
    expect(screen.getByText('Show Warning')).toBeInTheDocument();
    expect(screen.getByText('Show Info')).toBeInTheDocument();
  });

  it('shows success toast when showSuccess is called', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    expect(screen.getByText('Success message')).toBeInTheDocument();
  });

  it('shows error toast when showError is called', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Error'));
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('shows warning toast when showWarning is called', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Warning'));
    expect(screen.getByText('Warning message')).toBeInTheDocument();
  });

  it('shows info toast when showInfo is called', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Info'));
    expect(screen.getByText('Info message')).toBeInTheDocument();
  });

  it('can show multiple toasts simultaneously', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));
    
    expect(screen.getByText('Success message')).toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('removes toast when onClose is called', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Success'));
    expect(screen.getByText('Success message')).toBeInTheDocument();

    // Find and click the close button (the X button)
    const closeButtons = screen.getAllByRole('button');
    const closeButton = closeButtons.find(button => button.querySelector('.lucide-x'));
    expect(closeButton).toBeDefined();
    fireEvent.click(closeButton!);

    // After animation delay
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByText('Success message')).not.toBeInTheDocument();
  });

  it('respects custom duration', () => {
    const TestComponentWithDuration: React.FC = () => {
      const { showSuccess } = useToast();
      return (
        <button onClick={() => showSuccess('Custom duration', 1000)}>
          Show Custom Duration
        </button>
      );
    };

    render(
      <ToastProvider>
        <TestComponentWithDuration />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Show Custom Duration'));
    expect(screen.getByText('Custom duration')).toBeInTheDocument();

    // Should still be visible before custom duration
    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(screen.getByText('Custom duration')).toBeInTheDocument();

    // Should start closing after custom duration
    act(() => {
      vi.advanceTimersByTime(1);
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByText('Custom duration')).not.toBeInTheDocument();
  });
});