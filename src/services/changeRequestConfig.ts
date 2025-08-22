/**
 * Change Request Configuration
 * Configuration settings specific to change request functionality
 */

export interface ChangeRequestConfig {
  // API endpoints
  endpoints: {
    changeRequests: string;
    comments: string;
  };
  
  // Pagination settings
  pagination: {
    defaultPageSize: number;
    maxPageSize: number;
  };
  
  // File upload settings
  attachments: {
    maxFileSize: number; // in bytes
    allowedTypes: string[];
    maxFiles: number;
  };
  
  // UI settings
  ui: {
    autoRefreshInterval: number; // in milliseconds
    searchDebounceDelay: number; // in milliseconds
    maxDescriptionLength: number;
    maxCommentLength: number;
  };
  
  // Validation settings
  validation: {
    titleMinLength: number;
    titleMaxLength: number;
    descriptionMinLength: number;
    descriptionMaxLength: number;
    justificationMinLength: number;
    justificationMaxLength: number;
  };
}

/**
 * Default change request configuration
 */
export const defaultChangeRequestConfig: ChangeRequestConfig = {
  endpoints: {
    changeRequests: '/v1/change-requests',
    comments: '/v1/change-request-comments'
  },
  
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100
  },
  
  attachments: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'image/jpeg',
      'image/png',
      'image/gif'
    ],
    maxFiles: 5
  },
  
  ui: {
    autoRefreshInterval: 30000, // 30 seconds
    searchDebounceDelay: 300, // 300ms
    maxDescriptionLength: 200, // for list view truncation
    maxCommentLength: 1000
  },
  
  validation: {
    titleMinLength: 5,
    titleMaxLength: 200,
    descriptionMinLength: 10,
    descriptionMaxLength: 2000,
    justificationMinLength: 10,
    justificationMaxLength: 2000
  }
};

/**
 * Get change request configuration
 */
export const getChangeRequestConfig = (): ChangeRequestConfig => {
  // In the future, this could be extended to read from environment variables
  // or user preferences
  return defaultChangeRequestConfig;
};

/**
 * Status configuration for change requests
 */
export const statusConfig = {
  colors: {
    'Submitted': 'bg-blue-100 text-blue-700',
    'In Review': 'bg-orange-100 text-orange-700',
    'Approved': 'bg-green-100 text-green-700',
    'Rejected': 'bg-red-100 text-red-700'
  },
  
  icons: {
    'Submitted': 'FileText',
    'In Review': 'Clock',
    'Approved': 'CheckCircle',
    'Rejected': 'XCircle'
  },
  
  descriptions: {
    'Submitted': 'Waiting for product manager review',
    'In Review': 'Under management review',
    'Approved': 'Change request approved',
    'Rejected': 'Change request rejected'
  }
};

/**
 * Risk level configuration
 */
export const riskLevelConfig = {
  colors: {
    'Low': 'bg-green-100 text-green-700',
    'Medium': 'bg-orange-100 text-orange-700',
    'High': 'bg-red-100 text-red-700'
  },
  
  icons: {
    'Low': 'Shield',
    'Medium': 'AlertTriangle',
    'High': 'AlertCircle'
  },
  
  descriptions: {
    'Low': 'Minimal risk to operations',
    'Medium': 'Moderate risk requiring attention',
    'High': 'High risk requiring careful consideration'
  }
};

/**
 * Permission matrix for role-based access
 */
export const permissionMatrix = {
  requestor: {
    create: true,
    editOwn: true, // Only in Submitted status
    view: true,
    comment: true,
    delete: false
  },
  
  'Product Manager': {
    create: true,
    editOwn: true,
    editAssessment: true, // Any Submitted change request
    view: true,
    comment: true,
    delete: false
  },
  
  Management: {
    create: true,
    editOwn: true,
    editAssessment: true,
    approve: true, // Any In Review change request
    view: true,
    comment: true,
    delete: true
  },
  
  Administrator: {
    create: true,
    editOwn: true,
    editAssessment: true,
    approve: true,
    view: true,
    comment: true,
    delete: true
  }
};

/**
 * Get permissions for a user role
 */
export const getPermissionsForRole = (role: string) => {
  return permissionMatrix[role as keyof typeof permissionMatrix] || permissionMatrix.requestor;
};