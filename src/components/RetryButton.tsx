import React from 'react';
import { RefreshCw } from 'lucide-react';
import { ApiError } from '../services/errors';

interface RetryButtonProps {
  onRetry: () => void;
  error?: ApiError;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

const RetryButton: React.FC<RetryButtonProps> = ({
  onRetry,
  error,
  isLoading = false,
  disabled = false,
  className = '',
  variant = 'primary',
  size = 'md',
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'primary':
        return 'bg-blue-600 hover:bg-blue-700 text-white border-transparent';
      case 'secondary':
        return 'bg-gray-600 hover:bg-gray-700 text-white border-transparent';
      case 'outline':
        return 'bg-transparent hover:bg-gray-50 text-gray-700 border-gray-300';
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'px-3 py-1.5 text-sm';
      case 'md':
        return 'px-4 py-2 text-sm';
      case 'lg':
        return 'px-6 py-3 text-base';
    }
  };

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'w-3 h-3';
      case 'md':
        return 'w-4 h-4';
      case 'lg':
        return 'w-5 h-5';
    }
  };

  const isDisabled = disabled || isLoading;

  return (
    <button
      onClick={onRetry}
      disabled={isDisabled}
      className={`
        inline-flex items-center justify-center
        border rounded-md font-medium
        transition-colors duration-200
        focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500
        disabled:opacity-50 disabled:cursor-not-allowed
        ${getVariantClasses()}
        ${getSizeClasses()}
        ${className}
      `}
    >
      <RefreshCw 
        className={`${getIconSize()} mr-2 ${isLoading ? 'animate-spin' : ''}`} 
      />
      {isLoading ? 'Retrying...' : 'Try Again'}
    </button>
  );
};

export default RetryButton;