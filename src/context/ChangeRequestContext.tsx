/**
 * Change Request Context
 * Provides state management and API integration for change requests
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { 
  ChangeRequest, 
  ChangeRequestFormData,
  ChangeRequestComment,
  ChangeRequestSearchRequest,
  CreateChangeRequestRequest,
  UpdateChangeRequestRequest
} from '../types';
import { 
  changeRequestApiService, 
  commentApiService,
  ChangeRequestTransformer,
  ChangeRequestErrorHandler,
  ChangeRequestErrorState
} from '../services';
import { ChangeRequestPermissions, UserContext } from '../services/changeRequestPermissions';
import { ChangeRequestWorkflow } from '../services/changeRequestWorkflow';
import { AssessmentValidator } from '../services/assessmentValidation';
import { EditSessionManager } from '../services/editSessionManager';

export interface ChangeRequestContextType {
  // State management
  changeRequests: ChangeRequest[];
  currentChangeRequest: ChangeRequest | null;
  comments: ChangeRequestComment[];
  loading: boolean;
  error: ChangeRequestErrorState;
  
  // Change Request operations
  loadChangeRequests: () => Promise<void>;
  loadChangeRequest: (id: number) => Promise<void>;
  createChangeRequest: (request: ChangeRequestFormData) => Promise<ChangeRequest>;
  updateChangeRequest: (id: number, request: Partial<ChangeRequestFormData>) => Promise<ChangeRequest>;
  deleteChangeRequest: (id: number) => Promise<void>;
  
  // Search and filtering
  searchChangeRequests: (criteria: ChangeRequestSearchRequest) => Promise<void>;
  filterByServiceId: (serviceId: number) => Promise<void>;
  filterByOrganization: (organization: string) => Promise<void>;
  filterByRiskLevel: (riskLevel: string) => Promise<void>;
  clearFilters: () => Promise<void>;
  
  // Approval operations
  approveChangeRequest: (id: number, message?: string) => Promise<void>;
  rejectChangeRequest: (id: number, message: string) => Promise<void>;
  
  // Comment operations
  loadComments: (changeRequestId: number) => Promise<void>;
  addComment: (changeRequestId: number, message: string) => Promise<void>;
  updateComment: (id: number, message: string) => Promise<void>;
  deleteComment: (id: number) => Promise<void>;
  
  // Role-based permissions
  canEdit: (changeRequest: ChangeRequest) => boolean;
  canApprove: (changeRequest: ChangeRequest) => boolean;
  canAddAssessment: (changeRequest: ChangeRequest) => boolean;
  canDelete: (changeRequest: ChangeRequest) => boolean;
  
  // Workflow management
  getWorkflowPhase: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestWorkflow.getCurrentPhase>;
  getWorkflowProgress: (changeRequest: ChangeRequest) => number;
  getWorkflowSteps: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestWorkflow.getWorkflowSteps>;
  getAvailableTransitions: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestWorkflow.getAvailableTransitions>;
  canMoveToNextPhase: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestWorkflow.canMoveToNextPhase>;
  getRequiredActions: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestWorkflow.getRequiredActions>;
  
  // Advanced permissions
  getFieldPermissions: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestPermissions.getFieldPermissions>;
  getAvailableActions: (changeRequest: ChangeRequest) => ReturnType<typeof ChangeRequestPermissions.getAvailableActions>;
  
  // Assessment validation
  validateAssessment: (changeRequest: ChangeRequest) => ReturnType<typeof AssessmentValidator.validateAssessment>;
  isAssessmentComplete: (changeRequest: ChangeRequest) => boolean;
  getAssessmentQuality: (changeRequest: ChangeRequest) => number;
  getAssessmentRecommendations: (changeRequest: ChangeRequest) => string[];
  
  // Assessment workflow
  submitAssessment: (id: number, assessmentData: Partial<ChangeRequestFormData>) => Promise<ChangeRequest>;
  submitForApproval: (id: number, assessmentData: Partial<ChangeRequestFormData>) => Promise<ChangeRequest>;
  
  // Requestor edit functionality
  canRequestorEdit: (changeRequest: ChangeRequest) => boolean;
  updateRequestorFields: (id: number, requestorData: Partial<ChangeRequestFormData>) => Promise<ChangeRequest>;
  hasUnsavedChanges: (changeRequestId: number) => boolean;
  saveEditSession: (changeRequestId: number, formData: Partial<ChangeRequestFormData>) => void;
  loadEditSession: (changeRequestId: number) => Partial<ChangeRequestFormData> | null;
  clearEditSession: (changeRequestId: number) => void;
  
  // Utility methods
  getChangeRequestById: (id: number) => ChangeRequest | undefined;
  getChangeRequestsByStatus: (status: ChangeRequest['status']) => ChangeRequest[];
  getCurrentUserChangeRequests: () => ChangeRequest[];
  
  // Error handling
  clearError: () => void;
  retryLastOperation: () => Promise<void>;
}

const ChangeRequestContext = createContext<ChangeRequestContextType | undefined>(undefined);

export interface ChangeRequestProviderProps {
  children: ReactNode;
  currentUser?: {
    id: string;
    role: 'Requestor' | 'Product Manager' | 'Management' | 'Administrator';
  };
}

export const ChangeRequestProvider: React.FC<ChangeRequestProviderProps> = ({ 
  children, 
  currentUser = { id: '1', role: 'Requestor' } 
}) => {
  // State
  const [changeRequests, setChangeRequests] = useState<ChangeRequest[]>([]);
  const [currentChangeRequest, setCurrentChangeRequest] = useState<ChangeRequest | null>(null);
  const [comments, setComments] = useState<ChangeRequestComment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<ChangeRequestErrorState>(
    ChangeRequestErrorHandler.createInitialErrorState()
  );
  const [lastOperation, setLastOperation] = useState<(() => Promise<any>) | null>(null);

  // Helper function to handle API operations with error handling
  const handleApiOperation = useCallback(async (
    operation: () => Promise<any>,
    context: string
  ): Promise<any> => {
    setLoading(true);
    setError(ChangeRequestErrorHandler.createInitialErrorState());
    
    try {
      const result = await operation();
      return result;
    } catch (err: any) {
      const apiError = ChangeRequestErrorHandler.handleApiError(err, context as any);
      setError(prevError => ChangeRequestErrorHandler.updateErrorState(prevError, apiError));
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Change Request operations
  const loadChangeRequests = useCallback(async (): Promise<void> => {
    const operation = async () => {
      const requests = await changeRequestApiService.getAllChangeRequests();
      setChangeRequests(requests);
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'fetch');
  }, [handleApiOperation]);

  const loadChangeRequest = useCallback(async (id: number): Promise<void> => {
    const operation = async () => {
      const request = await changeRequestApiService.getChangeRequestById(id);
      setCurrentChangeRequest(request);
      
      // Update the request in the list if it exists
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? request : cr)
      );
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'fetch');
  }, [handleApiOperation]);

  const createChangeRequest = useCallback(async (formData: ChangeRequestFormData): Promise<ChangeRequest> => {
    const operation = async () => {
      const createRequest = ChangeRequestTransformer.transformToCreateRequest(formData);
      const newRequest = await changeRequestApiService.createChangeRequest(createRequest);
      
      setChangeRequests(prev => [...prev, newRequest]);
      setCurrentChangeRequest(newRequest);
      
      return newRequest;
    };
    
    setLastOperation(() => operation);
    return await handleApiOperation(operation, 'create');
  }, [handleApiOperation]);

  const updateChangeRequest = useCallback(async (
    id: number, 
    formData: Partial<ChangeRequestFormData>
  ): Promise<ChangeRequest> => {
    const operation = async () => {
      const updateRequest = ChangeRequestTransformer.transformToUpdateRequest(formData);
      const updatedRequest = await changeRequestApiService.updateChangeRequest(id, updateRequest);
      
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? updatedRequest : cr)
      );
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(updatedRequest);
      }
      
      return updatedRequest;
    };
    
    setLastOperation(() => operation);
    return await handleApiOperation(operation, 'update');
  }, [handleApiOperation, currentChangeRequest]);

  const deleteChangeRequest = useCallback(async (id: number): Promise<void> => {
    const operation = async () => {
      await changeRequestApiService.deleteChangeRequest(id);
      
      setChangeRequests(prev => prev.filter(cr => cr.id !== id));
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(null);
      }
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'delete');
  }, [handleApiOperation, currentChangeRequest]);

  // Search and filtering operations
  const searchChangeRequests = useCallback(async (criteria: ChangeRequestSearchRequest): Promise<void> => {
    const operation = async () => {
      const results = await changeRequestApiService.searchChangeRequests(criteria);
      setChangeRequests(results);
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'search');
  }, [handleApiOperation]);

  const filterByServiceId = useCallback(async (serviceId: number): Promise<void> => {
    const operation = async () => {
      const results = await changeRequestApiService.getChangeRequestsByServiceId(serviceId);
      setChangeRequests(results);
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'fetch');
  }, [handleApiOperation]);

  const filterByOrganization = useCallback(async (organization: string): Promise<void> => {
    const operation = async () => {
      const results = await changeRequestApiService.getChangeRequestsByOrganization(organization);
      setChangeRequests(results);
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'fetch');
  }, [handleApiOperation]);

  const filterByRiskLevel = useCallback(async (riskLevel: string): Promise<void> => {
    const operation = async () => {
      const results = await changeRequestApiService.getChangeRequestsByRiskLevel(riskLevel);
      setChangeRequests(results);
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'fetch');
  }, [handleApiOperation]);

  const clearFilters = useCallback(async (): Promise<void> => {
    await loadChangeRequests();
  }, [loadChangeRequests]);

  // Approval operations
  const approveChangeRequest = useCallback(async (id: number, message?: string): Promise<void> => {
    const operation = async () => {
      const approvedRequest = await changeRequestApiService.approveChangeRequest(id, message);
      
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? approvedRequest : cr)
      );
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(approvedRequest);
      }
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'approve');
  }, [handleApiOperation, currentChangeRequest]);

  const rejectChangeRequest = useCallback(async (id: number, message: string): Promise<void> => {
    const operation = async () => {
      const rejectedRequest = await changeRequestApiService.rejectChangeRequest(id, message);
      
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? rejectedRequest : cr)
      );
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(rejectedRequest);
      }
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'update');
  }, [handleApiOperation, currentChangeRequest]);

  // Comment operations
  const loadComments = useCallback(async (changeRequestId: number): Promise<void> => {
    const operation = async () => {
      const requestComments = await commentApiService.getCommentsByChangeRequestId(changeRequestId);
      // Sort comments chronologically (oldest first) as required by 7.5
      const sortedComments = requestComments.sort((a, b) => 
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      setComments(sortedComments);
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'fetch');
  }, [handleApiOperation]);

  const addComment = useCallback(async (changeRequestId: number, message: string): Promise<void> => {
    const operation = async () => {
      const createRequest = ChangeRequestTransformer.transformToCreateCommentRequest(changeRequestId, message);
      const newComment = await commentApiService.createComment(createRequest);
      
      // Add new comment and sort chronologically to maintain order
      setComments(prev => {
        const updatedComments = [...prev, newComment];
        return updatedComments.sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      });
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'create');
  }, [handleApiOperation]);

  const updateComment = useCallback(async (id: number, message: string): Promise<void> => {
    const operation = async () => {
      const updateRequest = ChangeRequestTransformer.transformToUpdateCommentRequest(message);
      const updatedComment = await commentApiService.updateComment(id, updateRequest);
      
      // Update comment and maintain chronological order
      setComments(prev => {
        const updatedComments = prev.map(comment => comment.id === id ? updatedComment : comment);
        return updatedComments.sort((a, b) => 
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      });
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'update');
  }, [handleApiOperation]);

  const deleteComment = useCallback(async (id: number): Promise<void> => {
    const operation = async () => {
      await commentApiService.deleteComment(id);
      
      setComments(prev => prev.filter(comment => comment.id !== id));
    };
    
    setLastOperation(() => operation);
    await handleApiOperation(operation, 'delete');
  }, [handleApiOperation]);

  // Role-based permissions using the new permission system
  const canEdit = useCallback((changeRequest: ChangeRequest): boolean => {
    return ChangeRequestPermissions.canEditBasicFields(currentUser, changeRequest).allowed;
  }, [currentUser]);

  const canApprove = useCallback((changeRequest: ChangeRequest): boolean => {
    return ChangeRequestPermissions.canApprove(currentUser, changeRequest).allowed;
  }, [currentUser]);

  const canAddAssessment = useCallback((changeRequest: ChangeRequest): boolean => {
    return ChangeRequestPermissions.canEditAssessmentFields(currentUser, changeRequest).allowed;
  }, [currentUser]);

  const canDelete = useCallback((changeRequest: ChangeRequest): boolean => {
    return ChangeRequestPermissions.canDelete(currentUser, changeRequest).allowed;
  }, [currentUser]);

  // Workflow management methods
  const getWorkflowPhase = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestWorkflow.getCurrentPhase(changeRequest);
  }, []);

  const getWorkflowProgress = useCallback((changeRequest: ChangeRequest): number => {
    return ChangeRequestWorkflow.getWorkflowProgress(changeRequest);
  }, []);

  const getWorkflowSteps = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestWorkflow.getWorkflowSteps(changeRequest);
  }, []);

  const getAvailableTransitions = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestWorkflow.getAvailableTransitions(currentUser, changeRequest);
  }, [currentUser]);

  const canMoveToNextPhase = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestWorkflow.canMoveToNextPhase(changeRequest, currentUser);
  }, [currentUser]);

  const getRequiredActions = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestWorkflow.getRequiredActions(changeRequest, currentUser);
  }, [currentUser]);

  // Advanced permission methods
  const getFieldPermissions = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestPermissions.getFieldPermissions(currentUser, changeRequest);
  }, [currentUser]);

  const getAvailableActions = useCallback((changeRequest: ChangeRequest) => {
    return ChangeRequestPermissions.getAvailableActions(currentUser, changeRequest);
  }, [currentUser]);

  // Assessment validation methods
  const validateAssessment = useCallback((changeRequest: ChangeRequest) => {
    return AssessmentValidator.validateAssessment(changeRequest);
  }, []);

  const isAssessmentComplete = useCallback((changeRequest: ChangeRequest): boolean => {
    return AssessmentValidator.isReadyForApproval(changeRequest);
  }, []);

  const getAssessmentQuality = useCallback((changeRequest: ChangeRequest): number => {
    return AssessmentValidator.getQualityScore(changeRequest);
  }, []);

  const getAssessmentRecommendations = useCallback((changeRequest: ChangeRequest): string[] => {
    return AssessmentValidator.getRecommendations(changeRequest);
  }, []);

  // Assessment workflow methods
  const submitAssessment = useCallback(async (
    id: number, 
    assessmentData: Partial<ChangeRequestFormData>
  ): Promise<ChangeRequest> => {
    const operation = async () => {
      const updateRequest = ChangeRequestTransformer.transformToUpdateRequest(assessmentData);
      const updatedRequest = await changeRequestApiService.updateChangeRequest(id, updateRequest);
      
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? updatedRequest : cr)
      );
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(updatedRequest);
      }
      
      return updatedRequest;
    };
    
    setLastOperation(() => operation);
    return await handleApiOperation(operation, 'update');
  }, [handleApiOperation, currentChangeRequest]);

  const submitForApproval = useCallback(async (
    id: number, 
    assessmentData: Partial<ChangeRequestFormData>
  ): Promise<ChangeRequest> => {
    const operation = async () => {
      // First update with assessment data
      const updateRequest = ChangeRequestTransformer.transformToUpdateRequest(assessmentData);
      const updatedRequest = await changeRequestApiService.updateChangeRequest(id, updateRequest);
      
      // Validate assessment is complete before moving to approval
      const validation = AssessmentValidator.validateAssessment(updatedRequest);
      if (!validation.isValid) {
        throw new Error('Assessment must be complete before submitting for approval');
      }
      
      // The status should automatically move to "In Review" based on the workflow logic
      // This will be handled by the backend or can be explicitly set here
      
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? updatedRequest : cr)
      );
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(updatedRequest);
      }
      
      return updatedRequest;
    };
    
    setLastOperation(() => operation);
    return await handleApiOperation(operation, 'update');
  }, [handleApiOperation, currentChangeRequest]);

  // Error handling
  const clearError = useCallback((): void => {
    setError(ChangeRequestErrorHandler.clearErrorState());
  }, []);

  const retryLastOperation = useCallback(async (): Promise<void> => {
    if (lastOperation) {
      await lastOperation();
    }
  }, [lastOperation]);

  // Utility methods for data transformation
  const getChangeRequestById = useCallback((id: number): ChangeRequest | undefined => {
    return changeRequests.find(cr => cr.id === id);
  }, [changeRequests]);

  const getChangeRequestsByStatus = useCallback((status: ChangeRequest['status']): ChangeRequest[] => {
    return changeRequests.filter(cr => cr.status === status);
  }, [changeRequests]);

  const getCurrentUserChangeRequests = useCallback((): ChangeRequest[] => {
    return changeRequests.filter(cr => cr.created_by_user_id === currentUser.id);
  }, [changeRequests, currentUser.id]);

  // Requestor edit functionality
  const canRequestorEdit = useCallback((changeRequest: ChangeRequest): boolean => {
    // Must be the requestor and change request must be in "Submitted" status
    return changeRequest.created_by_user_id === currentUser.id &&
           changeRequest.status === 'Submitted' &&
           ChangeRequestPermissions.canEditBasicFields(currentUser, changeRequest).allowed;
  }, [currentUser]);

  const updateRequestorFields = useCallback(async (
    id: number, 
    requestorData: Partial<ChangeRequestFormData>
  ): Promise<ChangeRequest> => {
    const operation = async () => {
      // Only allow basic fields that requestors can edit
      const allowedFields: Partial<ChangeRequestFormData> = {
        title: requestorData.title,
        organization: requestorData.organization,
        product: requestorData.product,
        service_id: requestorData.service_id,
        requestor_name: requestorData.requestor_name,
        requestor_contact: requestorData.requestor_contact,
        requestor_organization: requestorData.requestor_organization,
        description: requestorData.description,
        justification: requestorData.justification,
        attachment_urls: requestorData.attachment_urls
      };

      const updateRequest = ChangeRequestTransformer.transformToUpdateRequest(allowedFields);
      const updatedRequest = await changeRequestApiService.updateChangeRequest(id, updateRequest);
      
      setChangeRequests(prev => 
        prev.map(cr => cr.id === id ? updatedRequest : cr)
      );
      
      if (currentChangeRequest?.id === id) {
        setCurrentChangeRequest(updatedRequest);
      }
      
      // Clear edit session after successful save
      EditSessionManager.markAsSaved(id, currentUser.id);
      
      return updatedRequest;
    };
    
    setLastOperation(() => operation);
    return await handleApiOperation(operation, 'update');
  }, [handleApiOperation, currentChangeRequest, currentUser]);

  const hasUnsavedChanges = useCallback((changeRequestId: number): boolean => {
    return EditSessionManager.hasUnsavedChanges(changeRequestId, currentUser.id);
  }, [currentUser]);

  const saveEditSession = useCallback((
    changeRequestId: number, 
    formData: Partial<ChangeRequestFormData>
  ): void => {
    EditSessionManager.updateFormData(changeRequestId, currentUser.id, formData, true);
  }, [currentUser]);

  const loadEditSession = useCallback((changeRequestId: number): Partial<ChangeRequestFormData> | null => {
    const session = EditSessionManager.loadEditSession(changeRequestId, currentUser.id);
    return session?.formData || null;
  }, [currentUser]);

  const clearEditSession = useCallback((changeRequestId: number): void => {
    EditSessionManager.clearEditSession(changeRequestId, currentUser.id);
  }, [currentUser]);

  // Initialize context - check if we should use mock data
  useEffect(() => {
    if (currentUser) {
      const useMockData = import.meta.env.VITE_USE_MOCK_DATA === 'true';
      console.log('ChangeRequestContext initialized for user:', currentUser.role);
      
      if (useMockData) {
        console.log('Using mock data mode - backend not required');
        // Set some mock data to prevent loading states
        setChangeRequests([]);
        setLoading(false);
      }
    }
  }, [currentUser?.id, currentUser?.role]);

  const contextValue: ChangeRequestContextType = {
    // State
    changeRequests,
    currentChangeRequest,
    comments,
    loading,
    error,
    
    // Change Request operations
    loadChangeRequests,
    loadChangeRequest,
    createChangeRequest,
    updateChangeRequest,
    deleteChangeRequest,
    
    // Search and filtering
    searchChangeRequests,
    filterByServiceId,
    filterByOrganization,
    filterByRiskLevel,
    clearFilters,
    
    // Approval operations
    approveChangeRequest,
    rejectChangeRequest,
    
    // Comment operations
    loadComments,
    addComment,
    updateComment,
    deleteComment,
    
    // Role-based permissions
    canEdit,
    canApprove,
    canAddAssessment,
    canDelete,
    
    // Workflow management
    getWorkflowPhase,
    getWorkflowProgress,
    getWorkflowSteps,
    getAvailableTransitions,
    canMoveToNextPhase,
    getRequiredActions,
    
    // Advanced permissions
    getFieldPermissions,
    getAvailableActions,
    
    // Assessment validation
    validateAssessment,
    isAssessmentComplete,
    getAssessmentQuality,
    getAssessmentRecommendations,
    
    // Assessment workflow
    submitAssessment,
    submitForApproval,
    
    // Requestor edit functionality
    canRequestorEdit,
    updateRequestorFields,
    hasUnsavedChanges,
    saveEditSession,
    loadEditSession,
    clearEditSession,
    
    // Utility methods
    getChangeRequestById,
    getChangeRequestsByStatus,
    getCurrentUserChangeRequests,
    
    // Error handling
    clearError,
    retryLastOperation
  };

  return (
    <ChangeRequestContext.Provider value={contextValue}>
      {children}
    </ChangeRequestContext.Provider>
  );
};

export const useChangeRequests = () => {
  const context = useContext(ChangeRequestContext);
  if (!context) {
    throw new Error('useChangeRequests must be used within a ChangeRequestProvider');
  }
  return context;
};