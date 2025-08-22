import React, { useState } from 'react';
import { useToast } from './ToastContainer';
import { ApiError, ApiErrorHandler } from '../services/errors';
import ErrorDisplay from './ErrorDisplay';
import LoadingSpinner from './LoadingSpinner';
import LoadingOverlay from './LoadingOverlay';
import RetryButton from './RetryButton';
import SkeletonLoader, { ServiceCardSkeleton } from './SkeletonLoader';

/**
 * Example component demonstrating all error handling and user feedback components
 * This is for demonstration purposes and shows how to integrate all the components
 */
const ErrorHandlingExample: React.FC = () => {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [showOverlay, setShowOverlay] = useState(false);

  // Simulate different types of errors
  const simulateNetworkError = () => {
    const error: ApiError = {
      type: 'network',
      message: 'Failed to connect to server',
    };
    setError(error);
    showError(ApiErrorHandler.getUserMessage(error));
  };

  const simulateValidationError = () => {
    const error: ApiError = {
      type: 'validation',
      message: 'Validation failed',
      statusCode: 400,
      details: {
        name: 'Name is required',
        email: 'Invalid email format',
      },
    };
    setError(error);
    showError(ApiErrorHandler.getUserMessage(error));
  };

  const simulateServerError = () => {
    const error: ApiError = {
      type: 'server',
      message: 'Internal server error',
      statusCode: 500,
    };
    setError(error);
    showError(ApiErrorHandler.getUserMessage(error));
  };

  const simulateTimeoutError = () => {
    const error: ApiError = {
      type: 'timeout',
      message: 'Request timed out',
    };
    setError(error);
    showError(ApiErrorHandler.getUserMessage(error));
  };

  const simulateLoading = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      showSuccess('Operation completed successfully!');
    }, 2000);
  };

  const simulateOverlay = () => {
    setShowOverlay(true);
    setTimeout(() => {
      setShowOverlay(false);
      showInfo('Overlay operation completed');
    }, 3000);
  };

  const handleRetry = () => {
    setError(null);
    showInfo('Retrying operation...');
    // Simulate retry logic
    setTimeout(() => {
      showSuccess('Retry successful!');
    }, 1000);
  };

  const clearError = () => {
    setError(null);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        Error Handling & User Feedback Components
      </h1>

      {/* Toast Notifications Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Toast Notifications</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => showSuccess('Success message!')}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Show Success
          </button>
          <button
            onClick={() => showError('Error message!')}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Show Error
          </button>
          <button
            onClick={() => showWarning('Warning message!')}
            className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
          >
            Show Warning
          </button>
          <button
            onClick={() => showInfo('Info message!')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Show Info
          </button>
        </div>
      </section>

      {/* Loading States Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Loading States</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <h3 className="font-medium">Loading Spinners</h3>
            <div className="flex items-center space-x-4">
              <LoadingSpinner size="sm" />
              <LoadingSpinner size="md" />
              <LoadingSpinner size="lg" />
            </div>
            <LoadingSpinner text="Loading data..." />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium">Skeleton Loaders</h3>
            <SkeletonLoader />
            <SkeletonLoader variant="rectangular" height="3rem" />
            <SkeletonLoader variant="circular" width="3rem" height="3rem" />
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium">Service Card Skeleton</h3>
            <ServiceCardSkeleton />
          </div>
        </div>
        
        <div className="flex space-x-4">
          <button
            onClick={simulateLoading}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? <LoadingSpinner size="sm" text="Loading..." /> : 'Simulate Loading'}
          </button>
          <button
            onClick={simulateOverlay}
            className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
          >
            Show Loading Overlay
          </button>
        </div>
      </section>

      {/* Error Display Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Error Handling</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={simulateNetworkError}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Network Error
          </button>
          <button
            onClick={simulateValidationError}
            className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
          >
            Validation Error
          </button>
          <button
            onClick={simulateServerError}
            className="px-4 py-2 bg-red-800 text-white rounded hover:bg-red-900"
          >
            Server Error
          </button>
          <button
            onClick={simulateTimeoutError}
            className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
          >
            Timeout Error
          </button>
        </div>

        {error && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Error Display (Card Variant)</h3>
              <button
                onClick={clearError}
                className="px-3 py-1 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              >
                Clear Error
              </button>
            </div>
            <ErrorDisplay
              error={error}
              onRetry={handleRetry}
              variant="card"
            />
            
            <h3 className="font-medium">Error Display (Banner Variant)</h3>
            <ErrorDisplay
              error={error}
              onRetry={handleRetry}
              variant="banner"
            />
            
            <h3 className="font-medium">Error Display (Inline Variant)</h3>
            <ErrorDisplay
              error={error}
              onRetry={handleRetry}
              variant="inline"
            />
          </div>
        )}
      </section>

      {/* Retry Button Section */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-800">Retry Buttons</h2>
        <div className="flex flex-wrap gap-4">
          <RetryButton onRetry={() => showInfo('Retry clicked!')} />
          <RetryButton 
            onRetry={() => showInfo('Secondary retry clicked!')} 
            variant="secondary" 
          />
          <RetryButton 
            onRetry={() => showInfo('Outline retry clicked!')} 
            variant="outline" 
          />
          <RetryButton 
            onRetry={() => showInfo('Small retry clicked!')} 
            size="sm" 
          />
          <RetryButton 
            onRetry={() => showInfo('Large retry clicked!')} 
            size="lg" 
          />
          <RetryButton 
            onRetry={() => {}} 
            isLoading={true} 
          />
        </div>
      </section>

      {/* Loading Overlay */}
      <LoadingOverlay 
        isVisible={showOverlay} 
        message="Processing your request..." 
      />
    </div>
  );
};

export default ErrorHandlingExample;