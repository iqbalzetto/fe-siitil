import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Service, MasterData, ServiceUpdate, ChangeRequest, User, Product, CreateServiceRequest, UpdateServiceRequest, ServiceFormData } from '../types';
import { apiService } from '../services/apiService';
import { ApiError, ApiErrorHandler, ErrorState, createErrorState, setErrorState, clearErrorState } from '../services/errors';
import { useAuth } from './AuthContext';

interface ServiceContextType {
  // Service data and state
  services: Service[];
  loading: boolean;
  error: ErrorState;
  
  // Legacy data (keeping for compatibility with existing components)
  changeRequests: ChangeRequest[];
  users: User[];
  products: Product[];
  masterData: MasterData;
  currentUser: User;
  
  // Updated async service methods
  addService: (service: ServiceFormData) => Promise<Service>;
  updateService: (id: number, service: Partial<ServiceFormData>) => Promise<Service>;
  deleteService: (id: number) => Promise<void>;
  getService: (id: number) => Service | undefined;
  refreshServices: () => Promise<void>;
  
  // Error handling methods
  clearError: () => void;
  retryLastOperation: () => Promise<void>;
  
  // Legacy methods (keeping for compatibility)
  addServiceUpdate: (serviceId: string, update: Omit<ServiceUpdate, 'id'>) => void;
  updateServiceUpdate: (serviceId: string, updateId: string, update: Partial<ServiceUpdate>) => void;
  deleteServiceUpdate: (serviceId: string, updateId: string) => void;
  addChangeRequest: (changeRequest: Omit<ChangeRequest, 'id' | 'createdAt' | 'updated_at' | 'created_by_user_id'>) => void;
  updateChangeRequest: (id: string, changeRequest: Partial<ChangeRequest>) => void;
  deleteChangeRequest: (id: string) => void;
  getChangeRequest: (id: string) => ChangeRequest | undefined;
  getChangeRequestsByProduct: (productId: string) => ChangeRequest[];
  getChangeRequestsByUser: (userId: string) => ChangeRequest[];
  getUser: (id: string) => User | undefined;
  getProduct: (id: string) => Product | undefined;
}

const ServiceContext = createContext<ServiceContextType | undefined>(undefined);

// Mock data
const mockServices: Service[] = [
  {
    id: '1',
    name: 'Employee Email Setup',
    product: 'HR Portal',
    description: 'Email account provisioning for new employees',
    category: 'Access Management',
    slaType: 'Standard',
    status: 'Active',
    serviceOwner: 'IT Support Team',
    publiclyVisible: true,
    intendedBenefit: 'Ensures new employees have immediate access to corporate email systems for seamless communication and productivity.',
    requestProcedure: '1. Submit request through HR portal\n2. Provide employee details and department\n3. Wait for automated provisioning\n4. Receive credentials via secure channel',
    dependencies: ['Active Directory', 'Exchange Server'],
    updates: [
      {
        id: '1',
        title: 'Automated provisioning implementation',
        description: 'Implemented automated email account creation to reduce manual processing time',
        status: 'Completed',
        date: new Date('2024-01-10'),
        referenceLink: 'https://jira.telkom.co.id/browse/IT-1234'
      },
      {
        id: '2',
        title: 'Security enhancement upgrade',
        description: 'Adding multi-factor authentication for new email accounts',
        status: 'In Progress',
        date: new Date('2024-02-01'),
        referenceLink: 'https://confluence.telkom.co.id/security-upgrade'
      }
    ],
    lastUpdated: new Date('2024-01-15'),
    createdAt: new Date('2023-12-01')
  },
  {
    id: '2',
    name: 'VPN Access Request',
    product: 'Internal VPN',
    description: 'Secure remote access to internal network resources',
    category: 'Network Services',
    slaType: 'Priority',
    status: 'Active',
    serviceOwner: 'Network Security Team',
    publiclyVisible: true,
    intendedBenefit: 'Enables secure remote work capabilities and access to internal resources from external locations.',
    requestProcedure: '1. Submit VPN access request\n2. Justify business need\n3. Approval from line manager\n4. Security clearance check\n5. VPN client installation and configuration',
    dependencies: ['Firewall', 'Certificate Authority'],
    updates: [
      {
        id: '3',
        title: 'VPN client update to v2.1',
        description: 'Upgrading all VPN clients to improve connection stability and security',
        status: 'Planned',
        date: new Date('2024-02-15'),
        referenceLink: 'https://jira.telkom.co.id/browse/NET-5678'
      }
    ],
    lastUpdated: new Date('2024-01-10'),
    createdAt: new Date('2023-11-15')
  },
  {
    id: '3',
    name: 'Incident Reporting',
    product: 'ITSM Platform',
    description: 'System for reporting and tracking IT incidents',
    category: 'End-User Support',
    slaType: 'Critical',
    status: 'Active',
    serviceOwner: 'Service Desk',
    publiclyVisible: true,
    intendedBenefit: 'Provides structured incident management process to minimize downtime and improve service reliability.',
    requestProcedure: '1. Access ITSM portal\n2. Select incident type\n3. Provide detailed description\n4. Assign priority level\n5. Submit for triage',
    dependencies: ['ServiceNow', 'Monitoring Tools'],
    updates: [
      {
        id: '4',
        title: 'Mobile app integration',
        description: 'Added mobile application support for incident reporting on-the-go',
        status: 'Completed',
        date: new Date('2024-01-05'),
        referenceLink: 'https://confluence.telkom.co.id/mobile-integration'
      },
      {
        id: '5',
        title: 'AI-powered incident categorization',
        description: 'Implementing machine learning for automatic incident classification',
        status: 'In Progress',
        date: new Date('2024-02-20'),
        referenceLink: 'https://jira.telkom.co.id/browse/AI-9012'
      }
    ],
    lastUpdated: new Date('2024-01-20'),
    createdAt: new Date('2023-10-01')
  }
];

// Mock users
const mockUsers: User[] = [
  { id: '1', name: 'John Smith', email: 'john.smith@telkom.co.id', role: 'User' },
  { id: '2', name: 'Sarah Johnson', email: 'sarah.johnson@telkom.co.id', role: 'Product Manager' },
  { id: '3', name: 'Mike Chen', email: 'mike.chen@telkom.co.id', role: 'Management' },
  { id: '4', name: 'Lisa Anderson', email: 'lisa.anderson@telkom.co.id', role: 'User' },
  { id: '5', name: 'David Wilson', email: 'david.wilson@telkom.co.id', role: 'Product Manager' },
  { id: '6', name: 'Emma Brown', email: 'emma.brown@telkom.co.id', role: 'Management' }
];

// Mock products
const mockProducts: Product[] = [
  { id: '1', name: 'HR Portal', description: 'Human Resources management system', product_manager_id: '2' },
  { id: '2', name: 'Internal VPN', description: 'Virtual Private Network for remote access', product_manager_id: '5' },
  { id: '3', name: 'ITSM Platform', description: 'IT Service Management platform', product_manager_id: '2' },
  { id: '4', name: 'File Storage', description: 'Enterprise file storage solution', product_manager_id: '5' },
  { id: '5', name: 'Collaboration Tools', description: 'Team collaboration and communication tools', product_manager_id: '2' }
];

const mockMasterData: MasterData = {
  products: mockProducts.map(p => p.name),
  categories: ['End-User Support', 'Access Management', 'Network Services', 'Infrastructure', 'Security'],
  slaTypes: ['Standard', 'Priority', 'Critical'],
  serviceOwners: ['IT Support Team', 'Network Security Team', 'Service Desk', 'Infrastructure Team', 'Security Team'],
  users: mockUsers,
  productList: mockProducts
};

const mockChangeRequests: ChangeRequest[] = [
  {
    id: '1',
    title: 'Add Two-Factor Authentication to HR Portal',
    requestor_name: 'John Smith',
    requestor_contact: 'john.smith@telkom.co.id',
    product_id: '1',
    description: 'Request to implement two-factor authentication for enhanced security on the HR Portal',
    justification: 'Recent security audit recommended implementing 2FA to protect sensitive employee data and comply with new security policies.',
    attachment_urls: ['https://docs.telkom.co.id/security-audit-2024.pdf'],
    change_type: 'Normal',
    impacted_service_ids: ['1'],
    impact_assessment: 'Medium impact - will require user training and may cause temporary login delays during implementation',
    risk_level: 'Medium',
    risk_analysis: 'Risk of user resistance and potential lockouts during initial rollout. Mitigation: phased rollout with comprehensive training.',
    approver_ids: ['3'],
    status: 'In Review',
    created_by_user_id: '1',
    createdAt: new Date('2024-01-20'),
    updated_at: new Date('2024-01-22')
  },
  {
    id: '2',
    title: 'Upgrade VPN Infrastructure',
    requestor_name: 'Lisa Anderson',
    requestor_contact: 'lisa.anderson@telkom.co.id',
    product_id: '2',
    description: 'Upgrade VPN servers to support more concurrent users and improve connection speed',
    justification: 'Current VPN infrastructure is at 85% capacity and users are experiencing slow connections during peak hours.',
    attachment_urls: ['https://monitoring.telkom.co.id/vpn-capacity-report.pdf'],
    change_type: 'Major',
    impacted_service_ids: ['2'],
    impact_assessment: 'High impact - will require scheduled downtime and affect all remote workers',
    risk_level: 'High',
    risk_analysis: 'Risk of extended downtime if upgrade fails. Mitigation: thorough testing in staging environment and rollback plan.',
    approver_ids: ['3', '6'],
    status: 'Approved',
    approval_decision: 'Approved',
    approval_message: 'Approved for implementation during next maintenance window. Ensure proper communication to all users.',
    created_by_user_id: '4',
    createdAt: new Date('2024-01-18'),
    updated_at: new Date('2024-01-25')
  }
];

export const ServiceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Get authentication state
  const { isAuthenticated, isInitialized } = useAuth();
  
  // API-driven service state
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ErrorState>(createErrorState());
  const [lastOperation, setLastOperation] = useState<(() => Promise<any>) | null>(null);
  
  // Legacy state (keeping for compatibility with existing components)
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>(mockChangeRequests);
  const [users] = useState<User[]>(mockUsers);
  const [products] = useState<Product[]>(mockProducts);
  const [masterData] = useState<MasterData>(mockMasterData);
  const [currentUser, setCurrentUser] = useState<User>(mockUsers[0]); // Default to John Smith for demo

  // Data transformation utility
  const transformFormDataToCreateRequest = (formData: ServiceFormData): CreateServiceRequest => {
    return {
      service_name: formData.service_name,
      service_code: formData.service_code,
      product: formData.product || undefined,
      description: formData.description || undefined,
      category: formData.category || undefined,
      sla_type: formData.sla_type || undefined,
      service_owner: formData.service_owner || undefined,
      status: formData.status || undefined,
      dependencies: formData.dependencies || [],
      request_procedure: formData.request_procedure || undefined,
      updates: formData.updates || undefined,
      organization: formData.organization || undefined,
    };
  };

  const transformFormDataToUpdateRequest = (formData: Partial<ServiceFormData>): UpdateServiceRequest => {
    const updateRequest: UpdateServiceRequest = {};
    
    if (formData.service_name !== undefined) updateRequest.service_name = formData.service_name;
    if (formData.service_code !== undefined) updateRequest.service_code = formData.service_code;
    if (formData.product !== undefined) updateRequest.product = formData.product || undefined;
    if (formData.description !== undefined) updateRequest.description = formData.description || undefined;
    if (formData.category !== undefined) updateRequest.category = formData.category || undefined;
    if (formData.sla_type !== undefined) updateRequest.sla_type = formData.sla_type || undefined;
    if (formData.service_owner !== undefined) updateRequest.service_owner = formData.service_owner || undefined;
    if (formData.status !== undefined) updateRequest.status = formData.status || undefined;
    if (formData.dependencies !== undefined) updateRequest.dependencies = formData.dependencies || [];
    if (formData.request_procedure !== undefined) updateRequest.request_procedure = formData.request_procedure || undefined;
    if (formData.updates !== undefined) updateRequest.updates = formData.updates || undefined;
    if (formData.organization !== undefined) updateRequest.organization = formData.organization || undefined;
    
    return updateRequest;
  };

  // Load services from API only when authenticated
  useEffect(() => {
    // Don't load services until auth is initialized
    if (!isInitialized) {
      console.log('ServiceContext: Waiting for auth initialization...');
      return;
    }

    const useMockData = import.meta.env.VITE_USE_MOCK_DATA === 'true';
    
    if (useMockData) {
      console.log('ServiceContext: Using mock data mode - backend not required');
      // Set mock services data
      setServices([
        { id: '1', name: 'User Management System', description: 'Centralized user authentication', category: 'Security', owner: 'IT Security Team', status: 'Active', created_at: '2024-01-01T00:00:00Z', updated_at: '2024-01-15T10:30:00Z' },
        { id: '2', name: 'Analytics Platform', description: 'Business intelligence platform', category: 'Analytics', owner: 'Data Team', status: 'Active', created_at: '2024-01-05T00:00:00Z', updated_at: '2024-01-20T14:15:00Z' },
        { id: '3', name: 'Network Infrastructure', description: 'Core network infrastructure', category: 'Infrastructure', owner: 'Network Team', status: 'Active', created_at: '2024-01-10T00:00:00Z', updated_at: '2024-01-18T09:45:00Z' }
      ]);
      setLoading(false);
    } else if (isAuthenticated) {
      // Only load services if user is authenticated
      console.log('ServiceContext: User is authenticated, loading services...');
      refreshServices().catch(() => {
        // Error is already handled in refreshServices
      });
    } else {
      // Clear services if user is not authenticated
      console.log('ServiceContext: User not authenticated, clearing services...');
      setServices([]);
      setLoading(false);
      setError(clearErrorState());
    }
  }, [isAuthenticated, isInitialized]);

  // API-driven service methods
  const refreshServices = async (): Promise<void> => {
    // Guard against calling API when not authenticated
    if (!isAuthenticated || !isInitialized) {
      console.log('ServiceContext: refreshServices blocked - not authenticated or not initialized');
      return;
    }

    const operation = async () => {
      console.log('ServiceContext: refreshServices called, isAuthenticated:', isAuthenticated, 'isInitialized:', isInitialized);
      setLoading(true);
      setError(clearErrorState());
      
      try {
        const fetchedServices = await apiService.getAllServices();
        setServices(fetchedServices);
      } catch (err) {
        const apiError = ApiErrorHandler.handleApiError(err);
        setError(setErrorState(apiError));
        // Don't re-throw the error to prevent unhandled promise rejections
      } finally {
        setLoading(false);
      }
    };

    setLastOperation(() => operation);
    await operation();
  };

  const addService = async (serviceData: ServiceFormData): Promise<Service> => {
    // Guard against calling API when not authenticated
    if (!isAuthenticated || !isInitialized) {
      throw new Error('Cannot add service: User not authenticated');
    }

    const operation = async (): Promise<Service> => {
      setLoading(true);
      setError(clearErrorState());
      
      try {
        const createRequest = transformFormDataToCreateRequest(serviceData);
        const newService = await apiService.createService(createRequest);
        setServices(prev => [...prev, newService]);
        return newService;
      } catch (err) {
        const apiError = ApiErrorHandler.handleApiError(err);
        setError(setErrorState(apiError));
        throw err; // Re-throw for form handling
      } finally {
        setLoading(false);
      }
    };

    setLastOperation(() => operation);
    return await operation();
  };

  const updateService = async (id: number, updates: Partial<ServiceFormData>): Promise<Service> => {
    // Guard against calling API when not authenticated
    if (!isAuthenticated || !isInitialized) {
      throw new Error('Cannot update service: User not authenticated');
    }

    const operation = async (): Promise<Service> => {
      setLoading(true);
      setError(clearErrorState());
      
      try {
        const updateRequest = transformFormDataToUpdateRequest(updates);
        const updatedService = await apiService.updateService(id, updateRequest);
        setServices(prev => prev.map(service => 
          service.id === id ? updatedService : service
        ));
        return updatedService;
      } catch (err) {
        const apiError = ApiErrorHandler.handleApiError(err);
        setError(setErrorState(apiError));
        throw err; // Re-throw for form handling
      } finally {
        setLoading(false);
      }
    };

    setLastOperation(() => operation);
    return await operation();
  };

  const deleteService = async (id: number): Promise<void> => {
    // Guard against calling API when not authenticated
    if (!isAuthenticated || !isInitialized) {
      throw new Error('Cannot delete service: User not authenticated');
    }

    const operation = async () => {
      setLoading(true);
      setError(clearErrorState());
      
      try {
        await apiService.deleteService(id);
        setServices(prev => prev.filter(service => service.id !== id));
      } catch (err) {
        const apiError = ApiErrorHandler.handleApiError(err);
        setError(setErrorState(apiError));
        throw err; // Re-throw for UI handling
      } finally {
        setLoading(false);
      }
    };

    setLastOperation(() => operation);
    await operation();
  };

  const getService = (id: number) => {
    return services.find(service => service.id === id);
  };

  // Error handling methods
  const clearError = () => {
    setError(clearErrorState());
  };

  const retryLastOperation = async (): Promise<void> => {
    if (lastOperation) {
      await lastOperation();
    }
  };

  const addServiceUpdate = (serviceId: string, updateData: Omit<ServiceUpdate, 'id'>) => {
    const newUpdate: ServiceUpdate = {
      ...updateData,
      id: Date.now().toString()
    };
    
    setServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { 
            ...service, 
            updates: [...service.updates, newUpdate],
            lastUpdated: new Date()
          }
        : service
    ));
  };

  const updateServiceUpdate = (serviceId: string, updateId: string, updateData: Partial<ServiceUpdate>) => {
    setServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { 
            ...service, 
            updates: service.updates.map(update => 
              update.id === updateId 
                ? { ...update, ...updateData }
                : update
            ),
            lastUpdated: new Date()
          }
        : service
    ));
  };

  const deleteServiceUpdate = (serviceId: string, updateId: string) => {
    setServices(prev => prev.map(service => 
      service.id === serviceId 
        ? { 
            ...service, 
            updates: service.updates.filter(update => update.id !== updateId),
            lastUpdated: new Date()
          }
        : service
    ));
  };

  const addChangeRequest = (changeRequestData: Omit<ChangeRequest, 'id' | 'createdAt' | 'updated_at' | 'created_by_user_id'>) => {
    const newChangeRequest: ChangeRequest = {
      ...changeRequestData,
      id: Date.now().toString(),
      created_by_user_id: currentUser.id,
      createdAt: new Date(),
      updated_at: new Date()
    };
    setChangeRequests(prev => [...prev, newChangeRequest]);
  };

  const updateChangeRequest = (id: string, updates: Partial<ChangeRequest>) => {
    setChangeRequests(prev => prev.map(changeRequest => 
      changeRequest.id === id 
        ? { ...changeRequest, ...updates, updated_at: new Date() }
        : changeRequest
    ));
  };

  const deleteChangeRequest = (id: string) => {
    setChangeRequests(prev => prev.filter(changeRequest => changeRequest.id !== id));
  };

  const getChangeRequest = (id: string) => {
    return changeRequests.find(changeRequest => changeRequest.id === id);
  };

  const getChangeRequestsByProduct = (productId: string) => {
    return changeRequests.filter(changeRequest => changeRequest.product_id === productId);
  };

  const getChangeRequestsByUser = (userId: string) => {
    return changeRequests.filter(changeRequest => changeRequest.created_by_user_id === userId);
  };

  const getUser = (id: string) => {
    return users.find(user => user.id === id);
  };

  const getProduct = (id: string) => {
    return products.find(product => product.id === id);
  };

  return (
    <ServiceContext.Provider value={{
      // API-driven service state
      services,
      loading,
      error,
      
      // Legacy data (keeping for compatibility)
      changeRequests,
      users,
      products,
      masterData,
      currentUser,
      
      // Updated async service methods
      addService,
      updateService,
      deleteService,
      getService,
      refreshServices,
      
      // Error handling methods
      clearError,
      retryLastOperation,
      
      // Legacy methods (keeping for compatibility)
      addServiceUpdate,
      updateServiceUpdate,
      deleteServiceUpdate,
      addChangeRequest,
      updateChangeRequest,
      deleteChangeRequest,
      getChangeRequest,
      getChangeRequestsByProduct,
      getChangeRequestsByUser,
      getUser,
      getProduct
    }}>
      {children}
    </ServiceContext.Provider>
  );
};

export const useServices = () => {
  const context = useContext(ServiceContext);
  if (!context) {
    throw new Error('useServices must be used within a ServiceProvider');
  }
  return context;
};