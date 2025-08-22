import React from 'react';

interface SkeletonLoaderProps {
  className?: string;
  variant?: 'text' | 'rectangular' | 'circular';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  className = '',
  variant = 'text',
  width,
  height,
  lines = 1,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case 'circular':
        return 'rounded-full';
      case 'rectangular':
        return 'rounded-md';
      case 'text':
      default:
        return 'rounded';
    }
  };

  const getDefaultDimensions = () => {
    switch (variant) {
      case 'circular':
        return { width: '2.5rem', height: '2.5rem' };
      case 'rectangular':
        return { width: '100%', height: '1rem' };
      case 'text':
      default:
        return { width: '100%', height: '1rem' };
    }
  };

  const dimensions = {
    width: width || getDefaultDimensions().width,
    height: height || getDefaultDimensions().height,
  };

  if (variant === 'text' && lines > 1) {
    return (
      <div className={`space-y-2 ${className}`}>
        {Array.from({ length: lines }).map((_, index) => (
          <div
            key={index}
            className={`animate-pulse bg-gray-200 ${getVariantClasses()}`}
            style={{
              width: index === lines - 1 ? '75%' : dimensions.width,
              height: dimensions.height,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`animate-pulse bg-gray-200 ${getVariantClasses()} ${className}`}
      style={dimensions}
    />
  );
};

// Predefined skeleton components for common use cases
export const ServiceCardSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`border rounded-lg p-4 space-y-3 ${className}`}>
    <div className="flex items-center space-x-3">
      <SkeletonLoader variant="circular" width="2rem" height="2rem" />
      <div className="flex-1 space-y-2">
        <SkeletonLoader width="60%" height="1rem" />
        <SkeletonLoader width="40%" height="0.75rem" />
      </div>
    </div>
    <SkeletonLoader lines={2} height="0.75rem" />
    <div className="flex space-x-2">
      <SkeletonLoader width="4rem" height="1.5rem" variant="rectangular" />
      <SkeletonLoader width="4rem" height="1.5rem" variant="rectangular" />
    </div>
  </div>
);

export const ServiceListSkeleton: React.FC<{ count?: number; className?: string }> = ({ 
  count = 3, 
  className = '' 
}) => (
  <div className={`space-y-4 ${className}`}>
    {Array.from({ length: count }).map((_, index) => (
      <ServiceCardSkeleton key={index} />
    ))}
  </div>
);

export const FormSkeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`space-y-4 ${className}`}>
    <div className="space-y-2">
      <SkeletonLoader width="6rem" height="1rem" />
      <SkeletonLoader height="2.5rem" variant="rectangular" />
    </div>
    <div className="space-y-2">
      <SkeletonLoader width="8rem" height="1rem" />
      <SkeletonLoader height="6rem" variant="rectangular" />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <SkeletonLoader width="5rem" height="1rem" />
        <SkeletonLoader height="2.5rem" variant="rectangular" />
      </div>
      <div className="space-y-2">
        <SkeletonLoader width="4rem" height="1rem" />
        <SkeletonLoader height="2.5rem" variant="rectangular" />
      </div>
    </div>
    <div className="flex space-x-2 pt-4">
      <SkeletonLoader width="5rem" height="2.5rem" variant="rectangular" />
      <SkeletonLoader width="4rem" height="2.5rem" variant="rectangular" />
    </div>
  </div>
);

export default SkeletonLoader;