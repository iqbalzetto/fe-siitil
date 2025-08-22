/**
 * Mock Data Service
 * Provides mock data for development when backend is not available
 */

import { ChangeRequest, ChangeRequestComment } from '../types';

export const mockChangeRequests: ChangeRequest[] = [
  {
    id: 1,
    change_title: 'Update User Authentication System',
    organization: 'IT Department',
    product: 'User Management System',
    service_id: 1,
    requestor_name: 'John Doe',
    requestor_contact: 'john.doe@company.com',
    requestor_organization: 'IT Department',
    description: 'Update the user authentication system to support multi-factor authentication',
    justification: 'Improve security and comply with new security policies',
    attachment: null,
    risk_description: 'Low risk change with proper testing',
    risk_level: 'Low',
    impact_description: 'Minimal impact on existing users',
    impacted_services: [1, 2],
    approvers: ['manager@company.com'],
    approve_message: null,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T14:30:00Z',
    status: 'In Review',
    created_by_user_id: '1'
  },
  {
    id: 2,
    change_title: 'Database Migration to PostgreSQL',
    organization: 'Data Team',
    product: 'Analytics Platform',
    service_id: 2,
    requestor_name: 'Jane Smith',
    requestor_contact: 'jane.smith@company.com',
    requestor_organization: 'Data Team',
    description: 'Migrate the analytics database from MySQL to PostgreSQL for better performance',
    justification: 'PostgreSQL offers better performance for our analytical workloads',
    attachment: null,
    risk_description: 'Medium risk due to data migration complexity',
    risk_level: 'Medium',
    impact_description: 'Temporary downtime during migration window',
    impacted_services: [2, 3],
    approvers: ['data-manager@company.com'],
    approve_message: 'Approved for implementation during maintenance window',
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-01-12T16:45:00Z',
    status: 'Approved',
    created_by_user_id: '2'
  },
  {
    id: 3,
    change_title: 'Network Security Update',
    organization: 'Security Team',
    product: 'Network Infrastructure',
    service_id: 3,
    requestor_name: 'Bob Wilson',
    requestor_contact: 'bob.wilson@company.com',
    requestor_organization: 'Security Team',
    description: 'Update firewall rules and implement new security policies',
    justification: 'Address recent security vulnerabilities and improve network protection',
    attachment: null,
    risk_description: null,
    risk_level: null,
    impact_description: null,
    impacted_services: [],
    approvers: [],
    approve_message: null,
    created_at: '2024-01-20T11:30:00Z',
    updated_at: null,
    status: 'Submitted',
    created_by_user_id: '3'
  }
];

export const mockComments: ChangeRequestComment[] = [
  {
    id: 1,
    change_request_id: 1,
    user_id: 1,
    message: 'This looks good, but we should consider the impact on mobile users.',
    created_at: '2024-01-15T12:00:00Z',
    author_name: 'Alice Johnson',
    author_role: 'Product Manager'
  },
  {
    id: 2,
    change_request_id: 1,
    user_id: 2,
    message: 'I agree. We should also test the integration with our SSO system.',
    created_at: '2024-01-15T13:15:00Z',
    author_name: 'Mike Chen',
    author_role: 'Technical Lead'
  },
  {
    id: 3,
    change_request_id: 2,
    user_id: 3,
    message: 'The migration plan looks comprehensive. When is the scheduled maintenance window?',
    created_at: '2024-01-11T10:30:00Z',
    author_name: 'Sarah Davis',
    author_role: 'Management'
  },
  {
    id: 4,
    change_request_id: 1,
    user_id: 4,
    message: 'We should also consider the rollback plan in case something goes wrong.',
    created_at: '2024-01-15T11:30:00Z',
    author_name: 'David Wilson',
    author_role: 'DevOps Engineer'
  },
  {
    id: 5,
    change_request_id: 1,
    user_id: 1,
    message: 'Good point about the rollback plan. I\'ll add that to the requirements.',
    created_at: '2024-01-15T14:00:00Z',
    author_name: 'Alice Johnson',
    author_role: 'Product Manager'
  }
];

export const getMockChangeRequests = (): Promise<ChangeRequest[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockChangeRequests]), 500);
  });
};

export const getMockChangeRequestById = (id: number): Promise<ChangeRequest | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const request = mockChangeRequests.find(cr => cr.id === id) || null;
      resolve(request);
    }, 300);
  });
};

export const getMockComments = (changeRequestId: number): Promise<ChangeRequestComment[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const comments = mockComments.filter(c => c.change_request_id === changeRequestId);
      resolve([...comments]);
    }, 200);
  });
};

// Mock Services Data
export const mockServices = [
  {
    id: 1,
    service_name: 'User Management System',
    description: 'Centralized user authentication and authorization system',
    category: 'Security',
    owner: 'IT Security Team',
    status: 'Active',
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-15T10:30:00Z'
  },
  {
    id: 2,
    service_name: 'Analytics Platform',
    description: 'Business intelligence and data analytics platform',
    category: 'Analytics',
    owner: 'Data Team',
    status: 'Active',
    created_at: '2024-01-05T00:00:00Z',
    updated_at: '2024-01-20T14:15:00Z'
  },
  {
    id: 3,
    service_name: 'Network Infrastructure',
    description: 'Core network infrastructure and security services',
    category: 'Infrastructure',
    owner: 'Network Team',
    status: 'Active',
    created_at: '2024-01-10T00:00:00Z',
    updated_at: '2024-01-18T09:45:00Z'
  }
];

export const getMockServices = (): Promise<any[]> => {
  return new Promise((resolve) => {
    setTimeout(() => resolve([...mockServices]), 300);
  });
};

export const createMockChangeRequest = (data: any): Promise<ChangeRequest> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newRequest: ChangeRequest = {
        id: Math.max(...mockChangeRequests.map(cr => cr.id)) + 1,
        change_title: data.change_title || 'New Change Request',
        organization: data.organization || null,
        product: data.product || null,
        service_id: data.service_id || null,
        requestor_name: data.requestor_name || null,
        requestor_contact: data.requestor_contact || null,
        requestor_organization: data.requestor_organization || null,
        description: data.description || null,
        justification: data.justification || null,
        attachment: data.attachment || null,
        risk_description: null,
        risk_level: null,
        impact_description: null,
        impacted_services: [],
        approvers: [],
        approve_message: null,
        created_at: new Date().toISOString(),
        updated_at: null,
        status: 'Submitted',
        created_by_user_id: '1'
      };
      mockChangeRequests.push(newRequest);
      resolve(newRequest);
    }, 400);
  });
};

export const updateMockChangeRequest = (id: number, data: any): Promise<ChangeRequest> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockChangeRequests.findIndex(cr => cr.id === id);
      if (index === -1) {
        reject(new Error('Change request not found'));
        return;
      }
      
      const updated = {
        ...mockChangeRequests[index],
        ...data,
        updated_at: new Date().toISOString()
      };
      mockChangeRequests[index] = updated;
      resolve(updated);
    }, 400);
  });
};

export const approveMockChangeRequest = (id: number, message?: string): Promise<ChangeRequest> => {
  return updateMockChangeRequest(id, {
    status: 'Approved',
    approve_message: message || 'Change request approved'
  });
};

export const rejectMockChangeRequest = (id: number, message: string): Promise<ChangeRequest> => {
  return updateMockChangeRequest(id, {
    status: 'Rejected',
    approve_message: message
  });
};

// Mock Comment Operations
export const createMockComment = (changeRequestId: number, message: string, userId: number = 1): Promise<ChangeRequestComment> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const newComment: ChangeRequestComment = {
        id: Math.max(...mockComments.map(c => c.id), 0) + 1,
        change_request_id: changeRequestId,
        user_id: userId,
        message: message.trim(),
        created_at: new Date().toISOString(),
        author_name: userId === 1 ? 'Current User' : 'Unknown User',
        author_role: userId === 1 ? 'Requestor' : 'User'
      };
      mockComments.push(newComment);
      resolve(newComment);
    }, 300);
  });
};

export const updateMockComment = (id: number, message: string): Promise<ChangeRequestComment> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockComments.findIndex(c => c.id === id);
      if (index === -1) {
        reject(new Error('Comment not found'));
        return;
      }
      
      const updated = {
        ...mockComments[index],
        message: message.trim()
      };
      mockComments[index] = updated;
      resolve(updated);
    }, 200);
  });
};

export const deleteMockComment = (id: number): Promise<void> => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const index = mockComments.findIndex(c => c.id === id);
      if (index === -1) {
        reject(new Error('Comment not found'));
        return;
      }
      
      mockComments.splice(index, 1);
      resolve();
    }, 200);
  });
};

// Mock Search and Filter Operations
export const searchMockChangeRequests = (criteria: {
  search?: string;
  service_id?: number;
  organization?: string;
  risk_level?: string;
}): Promise<ChangeRequest[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      let results = [...mockChangeRequests];

      // Filter by search term (search in title, description, justification)
      if (criteria.search?.trim()) {
        const searchTerm = criteria.search.toLowerCase();
        results = results.filter(cr => 
          cr.change_title.toLowerCase().includes(searchTerm) ||
          (cr.description && cr.description.toLowerCase().includes(searchTerm)) ||
          (cr.justification && cr.justification.toLowerCase().includes(searchTerm)) ||
          (cr.requestor_name && cr.requestor_name.toLowerCase().includes(searchTerm))
        );
      }

      // Filter by service ID
      if (criteria.service_id && criteria.service_id > 0) {
        results = results.filter(cr => cr.service_id === criteria.service_id);
      }

      // Filter by organization
      if (criteria.organization?.trim()) {
        results = results.filter(cr => cr.organization === criteria.organization);
      }

      // Filter by risk level
      if (criteria.risk_level?.trim()) {
        results = results.filter(cr => cr.risk_level === criteria.risk_level);
      }

      resolve(results);
    }, 400);
  });
};

export const filterMockChangeRequestsByServiceId = (serviceId: number): Promise<ChangeRequest[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const results = mockChangeRequests.filter(cr => cr.service_id === serviceId);
      resolve(results);
    }, 300);
  });
};

export const filterMockChangeRequestsByOrganization = (organization: string): Promise<ChangeRequest[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const results = mockChangeRequests.filter(cr => cr.organization === organization);
      resolve(results);
    }, 300);
  });
};

export const filterMockChangeRequestsByRiskLevel = (riskLevel: string): Promise<ChangeRequest[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const results = mockChangeRequests.filter(cr => cr.risk_level === riskLevel);
      resolve(results);
    }, 300);
  });
};