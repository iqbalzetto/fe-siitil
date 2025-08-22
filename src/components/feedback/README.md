# Error Handling and User Feedback Components

This directory contains a comprehensive set of components for handling errors and providing user feedback in the SIITIL application.

## Components Overview

### 1. Toast Notifications

**Components:** `Toast`, `ToastContainer`, `ToastProvider`, `useToast`

Toast notifications provide non-intrusive feedback to users about the success or failure of operations.

#### Usage

```tsx
import { useToast } from './components/ToastContainer';

function MyComponent() {
  const { showSuccess, showError, showWarning, showInfo } = useToast();

  const handleSuccess = () => {
    showSuccess('Operation completed successfully!');
  };

  const handleError = () => {
    showError('Something went wrong. Please try again.');
  };

  return (
    <div>
      <button onClick={handleSuccess}>Success</button>
      <button onClick={handleError}>Error</button>
    </div>
  );
}
```

#### Setup

Wrap your app with `ToastProvider`:

```tsx
import { ToastProvider } from './components/ToastContainer';

function App() {
  return (
    <ToastProvider>
      {/* Your app content */}
    </ToastProvider>
  );
}
```

### 2. Loading States

**Components:** `LoadingSpinner`, `LoadingOverlay`, `SkeletonLoader`

#### LoadingSpinner

Simple spinning loader for inline loading states.

```tsx
import LoadingSpinner from './components/LoadingSpinner';

// Basic usage
<LoadingSpinner />

// With text
<LoadingSpinner text="Loading data..." />

// Different sizes
<LoadingSpinner size="sm" />
<LoadingSpinner size="md" />
<LoadingSpinner size="lg" />
```

#### LoadingOverlay

Full-screen loading overlay for blocking operations.

```tsx
import LoadingOverlay from './components/LoadingOverlay';

function MyComponent() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <div>
      {/* Your content */}
      <LoadingOverlay 
        isVisible={isLoading} 
        message="Processing your request..." 
      />
    </div>
  );
}
```

#### SkeletonLoader

Placeholder loading states that match your content structure.

```tsx
import SkeletonLoader, { ServiceCardSkeleton, ServiceListSkeleton } from './components/SkeletonLoader';

// Basic skeleton
<SkeletonLoader />

// Multiple lines
<SkeletonLoader lines={3} />

// Different variants
<SkeletonLoader variant="rectangular" height="3rem" />
<SkeletonLoader variant="circular" width="3rem" height="3rem" />

// Predefined skeletons
<ServiceCardSkeleton />
<ServiceListSkeleton count={5} />
```

### 3. Error Handling

**Components:** `ErrorDisplay`, `ErrorBoundary`, `RetryButton`

#### ErrorDisplay

Displays API errors with appropriate styling and retry options.

```tsx
import ErrorDisplay from './components/ErrorDisplay';
import { ApiError } from '../services/errors';

function MyComponent() {
  const [error, setError] = useState<ApiError | null>(null);

  const handleRetry = () => {
    setError(null);
    // Retry logic here
  };

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        onRetry={handleRetry}
        variant="card" // 'card' | 'banner' | 'inline'
      />
    );
  }

  return <div>{/* Your content */}</div>;
}
```

#### ErrorBoundary

Catches JavaScript errors anywhere in the component tree.

```tsx
import ErrorBoundary from './components/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      {/* Your app content */}
    </ErrorBoundary>
  );
}

// With custom fallback
function CustomErrorFallback({ error, resetError }) {
  return (
    <div>
      <h2>Something went wrong</h2>
      <p>{error?.message}</p>
      <button onClick={resetError}>Try again</button>
    </div>
  );
}

<ErrorBoundary fallback={CustomErrorFallback}>
  {/* Your app content */}
</ErrorBoundary>
```

#### RetryButton

Standardized retry button with loading states.

```tsx
import RetryButton from './components/RetryButton';

function MyComponent() {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await retryOperation();
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <RetryButton
      onRetry={handleRetry}
      isLoading={isRetrying}
      variant="primary" // 'primary' | 'secondary' | 'outline'
      size="md" // 'sm' | 'md' | 'lg'
    />
  );
}
```

## Error Types

The system uses a standardized `ApiError` interface:

```tsx
interface ApiError {
  type: 'network' | 'validation' | 'server' | 'timeout';
  message: string;
  statusCode?: number;
  details?: Record<string, string>;
}
```

### Error Handling Utilities

```tsx
import { ApiErrorHandler } from '../services/errors';

// Handle and categorize errors
const apiError = ApiErrorHandler.handleApiError(error);

// Check if error is retryable
const canRetry = ApiErrorHandler.isRetryableError(apiError);

// Get user-friendly message
const userMessage = ApiErrorHandler.getUserMessage(apiError);
```

## Best Practices

### 1. Toast Notifications

- Use success toasts for completed actions
- Use error toasts for failed operations
- Use warning toasts for important information
- Use info toasts for general notifications
- Keep messages concise and actionable

### 2. Loading States

- Use skeleton loaders for content that's loading
- Use spinners for actions in progress
- Use overlays for blocking operations
- Always provide loading feedback for operations > 200ms

### 3. Error Handling

- Always handle errors gracefully
- Provide clear, actionable error messages
- Offer retry options for recoverable errors
- Use error boundaries to catch unexpected errors
- Log errors for debugging in development

### 4. Accessibility

- All components include proper ARIA labels
- Loading states are announced to screen readers
- Error messages are associated with form fields
- Keyboard navigation is supported

## Integration Example

```tsx
import React, { useState } from 'react';
import { useToast } from './components/ToastContainer';
import { ApiError, ApiErrorHandler } from '../services/errors';
import ErrorDisplay from './components/ErrorDisplay';
import LoadingSpinner from './components/LoadingSpinner';

function ServiceForm() {
  const { showSuccess, showError } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const handleSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);

    try {
      await apiService.createService(data);
      showSuccess('Service created successfully!');
    } catch (err) {
      const apiError = ApiErrorHandler.handleApiError(err);
      setError(apiError);
      showError(ApiErrorHandler.getUserMessage(apiError));
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    // Retry logic
  };

  if (error) {
    return (
      <ErrorDisplay
        error={error}
        onRetry={handleRetry}
        variant="card"
      />
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={loading}>
        {loading ? (
          <LoadingSpinner size="sm" text="Creating..." />
        ) : (
          'Create Service'
        )}
      </button>
    </form>
  );
}
```

## Testing

All components include comprehensive unit tests. Run tests with:

```bash
npm test src/components/__tests__
```

The test suite covers:
- Component rendering
- User interactions
- Error states
- Loading states
- Accessibility features
- Edge cases