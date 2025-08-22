import React from 'react';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders loading spinner', () => {
    render(<LoadingSpinner />);
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('renders with default medium size', () => {
    render(<LoadingSpinner />);
    const spinner = document.querySelector('.w-6');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('h-6');
  });

  it('renders with small size', () => {
    render(<LoadingSpinner size="sm" />);
    const spinner = document.querySelector('.w-4');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('h-4');
  });

  it('renders with large size', () => {
    render(<LoadingSpinner size="lg" />);
    const spinner = document.querySelector('.w-8');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('h-8');
  });

  it('renders with text when provided', () => {
    render(<LoadingSpinner text="Loading data..." />);
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('does not render text when not provided', () => {
    render(<LoadingSpinner />);
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<LoadingSpinner className="custom-class" />);
    const container = document.querySelector('.custom-class');
    expect(container).toBeInTheDocument();
  });

  it('has spinning animation', () => {
    render(<LoadingSpinner />);
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('centers content with flex layout', () => {
    render(<LoadingSpinner />);
    const container = document.querySelector('.flex');
    expect(container).toBeInTheDocument();
    expect(container).toHaveClass('items-center', 'justify-center');
  });
});