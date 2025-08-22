import React from 'react';
import { AlertCircle, Wifi, Clock, Server, AlertTriangle } from 'lucide-react';
import { ApiError, ApiErrorHandler } from '../services/errors';
import { ChangeRequestApiError, ChangeRequestErrorHandler } from '../services/changeRequestErrors';
import RetryButton from './RetryButton';

interface ErrorDisplayProps {
  error: ApiError | ChangeRequestApiError | null;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
  showRetry?: boolean;
  variant?: 'inline' | 'card' | 'banner';
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  isRetrying = false,
  className = '',
  showRetry = true,
  variant = 'card',
}) => {
  const getIcon = () => {
    switch (error.type) {
      case 'network':
        return <Wifi className="w-5 h-5" />;
      case 'timeout':
        return <Clock className="w-5 h-5" />;
      case 'server':
        return <Server className="w-5 h-5" />;
      case 'validation':
        return <AlertTriangle className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
  };

  const getVariantClasses = () => {
    switch (variant) {
      case 'inline':
        return 'flex items-center space-x-2 text-red-600';
      case 'banner':
        return 'bg-red-50 border border-red-200 rounded-md p-4';
      case 'card':
      default:
        return 'bg-red-50 border border-red-200 rounded-lg p-6 shadow-sm';
    }
  };

  if (!error) return null;

  // Handle different error types
  const userMessage = 'message' in error && typeof error.message === 'string' 
    ? error.message 
    : ApiErrorHandler.getUserMessage(error as ApiError);
    
  const isRetryable = 'type' in error 
    ? ChangeRequestErrorHandler.isRetryableError(error as ChangeRequestApiError)
    : ApiErrorHandler.isRetryableError(error as ApiError);

  if (variant === 'inline') {
    return (
      <div className={`${getVariantClasses()} ${className}`}>
        {getIcon()}
        <span className="text-sm">{userMessage}</span>
        {showRetry && isRetryable && onRetry && (
          <RetryButton
            onRetry={onRetry}
            isLoading={isRetrying}
            variant="outline"
            size="sm"
            className="ml-2"
          />
        )}
      </div>
    );
  }

  return (
    <div className={`${getVariantClasses()} ${className}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0 text-red-500">
          {getIcon()}
        </div>
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium text-red-800">
            {error.type === 'network' && 'Connection Error'}
            {error.type === 'timeout' && 'Request Timeout'}
            {error.type === 'server' && 'Server Error'}
            {error.type === 'validation' && 'Validation Error'}
          </h3>
          <div className="mt-1 text-sm text-red-700">
            <p>{userMessage}</p>
            
            {/* Show validation details if available */}
            {error.type === 'validation' && error.details && (
              <div className="mt-2">
                <p className="font-medium">Details:</p>
                <ul className="mt-1 list-disc list-inside space-y-1">
                  {Object.entries(error.details).map(([field, message]) => (
                    <li key={field} className="text-xs">
                      <span className="font-medium">{field}:</span> {message}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {/* Show status code if available */}
            {error.statusCode && (
              <p className="mt-1 text-xs text-red-600">
                Status Code: {error.statusCode}
              </p>
            )}
          </div>
          
          {/* Retry button */}
          {showRetry && isRetryable && onRetry && (
            <div className="mt-4">
              <RetryButton
                onRetry={onRetry}
                error={error}
                isLoading={isRetrying}
                variant="outline"
                size="sm"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorDisplay;