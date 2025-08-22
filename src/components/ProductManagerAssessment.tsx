import React, { useState } from 'react';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { useServices } from '../context/ServiceContext';
import { ChangeRequest, ChangeRequestFormData } from '../types';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Save, 
  ArrowRight,
  Users,
  Package,
  FileText
} from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import AssessmentStatusIndicator from './AssessmentStatusIndicator';

interface ProductManagerAssessmentProps {
  changeRequest: ChangeRequest;
  onAssessmentComplete?: () => void;
  className?: string;
}

const ProductManagerAssessment: React.FC<ProductManagerAssessmentProps> = ({
  changeRequest,
  onAssessmentComplete,
  className = ''
}) => {
  const { services, users } = useServices();
  const { 
    updateChangeRequest, 
    canAddAssessment, 
    getWorkflowPhase,
    canMoveToNextPhase,
    loading 
  } = useChangeRequests();

  const [assessmentData, setAssessmentData] = useState({
    risk_description: changeRequest.risk_description || '',
    risk_level: changeRequest.risk_level || null as 'Low' | 'Medium' | 'High' | null,
    impact_description: changeRequest.impact_description || '',
    impacted_services: changeRequest.impacted_services || [],
    approvers: changeRequest.approvers || []
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const canEdit = canAddAssessment(changeRequest);
  const workflowPhase = getWorkflowPhase(changeRequest);
  const nextPhaseInfo = canMoveToNextPhase(changeRequest);
  const managementUsers = users.filter(user => user.role === 'Management');

  // Handle form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'risk_level') {
      setAssessmentData(prev => ({ 
        ...prev, 
        [name]: value || null 
      }));
    } else {
      setAssessmentData(prev => ({ ...prev, [name]: value }));
    }

    // Clear validation error
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleImpactedServicesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => parseInt(option.value, 10));
    setAssessmentData(prev => ({ ...prev, impacted_services: selectedOptions }));
  };

  const handleApproversChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setAssessmentData(prev => ({ ...prev, approvers: selectedOptions }));
  };

  // Validate assessment data
  const validateAssessment = (): boolean => {
    const errors: Record<string, string> = {};

    if (!assessmentData.risk_description.trim()) {
      errors.risk_description = 'Risk assessment is required';
    } else if (assessmentData.risk_description.length < 10) {
      errors.risk_description = 'Risk assessment must be at least 10 characters';
    }

    if (!assessmentData.impact_description.trim()) {
      errors.impact_description = 'Impact assessment is required';
    } else if (assessmentData.impact_description.length < 10) {
      errors.impact_description = 'Impact assessment must be at least 10 characters';
    }

    if (!assessmentData.risk_level) {
      errors.risk_level = 'Risk level is required';
    }

    if (assessmentData.approvers.length === 0) {
      errors.approvers = 'At least one approver must be selected';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Submit assessment
  const handleSubmitAssessment = async () => {
    if (!validateAssessment()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const updateData: Partial<ChangeRequestFormData> = {
        risk_description: assessmentData.risk_description,
        risk_level: assessmentData.risk_level,
        impact_description: assessmentData.impact_description,
        impacted_services: assessmentData.impacted_services,
        approvers: assessmentData.approvers
      };

      await updateChangeRequest(changeRequest.id, updateData);
      
      if (onAssessmentComplete) {
        onAssessmentComplete();
      }
    } catch (error) {
      console.error('Failed to submit assessment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Submit for approval (move to next phase)
  const handleSubmitForApproval = async () => {
    if (!validateAssessment()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Update with assessment data and move to "In Review" status
      const updateData: Partial<ChangeRequestFormData> = {
        ...assessmentData,
        // The status will be automatically updated to "In Review" by the workflow system
      };

      await updateChangeRequest(changeRequest.id, updateData);
      
      if (onAssessmentComplete) {
        onAssessmentComplete();
      }
    } catch (error) {
      console.error('Failed to submit for approval:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if assessment is complete
  const isAssessmentComplete = assessmentData.risk_description.trim() && 
                              assessmentData.impact_description.trim() && 
                              assessmentData.risk_level &&
                              assessmentData.approvers.length > 0;

  const isAlreadyInReview = changeRequest.status === 'In Review';

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Assessment Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-orange-100 p-2 rounded-lg">
            <Shield className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-golden-gray-dark">
              Product Manager Assessment
            </h3>
            <p className="text-sm text-golden-gray">
              {workflowPhase.description}
            </p>
          </div>
        </div>
        
        {/* Assessment Status */}
        <AssessmentStatusIndicator 
          changeRequest={changeRequest}
          showDetails={false}
        />
      </div>

      {/* Detailed Assessment Status */}
      <AssessmentStatusIndicator 
        changeRequest={changeRequest}
        showDetails={true}
        className="mb-6"
      />

      {/* Assessment Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Assessment */}
        <div className="space-y-4">
          <div>
            <label htmlFor="risk_level" className="block text-sm font-semibold text-golden-gray-dark mb-2">
              Risk Level *
            </label>
            <select
              id="risk_level"
              name="risk_level"
              value={assessmentData.risk_level || ''}
              onChange={handleChange}
              disabled={!canEdit || isSubmitting}
              className={`golden-input ${validationErrors.risk_level ? 'border-red-500' : ''} ${!canEdit ? 'bg-gray-50' : ''}`}
            >
              <option value="">Select risk level</option>
              <option value="Low">Low - Minimal impact, low probability</option>
              <option value="Medium">Medium - Moderate impact or probability</option>
              <option value="High">High - Significant impact or high probability</option>
            </select>
            {validationErrors.risk_level && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.risk_level}</p>
            )}
          </div>

          <div>
            <label htmlFor="risk_description" className="block text-sm font-semibold text-golden-gray-dark mb-2">
              Risk Assessment *
            </label>
            <textarea
              id="risk_description"
              name="risk_description"
              value={assessmentData.risk_description}
              onChange={handleChange}
              disabled={!canEdit || isSubmitting}
              rows={4}
              className={`golden-input ${validationErrors.risk_description ? 'border-red-500' : ''} ${!canEdit ? 'bg-gray-50' : ''}`}
              placeholder="Describe potential risks, their likelihood, and mitigation strategies..."
            />
            {validationErrors.risk_description && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.risk_description}</p>
            )}
            <p className="text-xs text-golden-gray mt-1">
              Consider technical risks, business risks, and operational impacts
            </p>
          </div>

          <div>
            <label htmlFor="impacted_services" className="block text-sm font-semibold text-golden-gray-dark mb-2">
              Impacted Services
            </label>
            <select
              id="impacted_services"
              name="impacted_services"
              multiple
              value={assessmentData.impacted_services.map(id => id.toString())}
              onChange={handleImpactedServicesChange}
              disabled={!canEdit || isSubmitting}
              className={`golden-input ${!canEdit ? 'bg-gray-50' : ''}`}
              size={4}
            >
              {services.map(service => (
                <option key={service.id} value={service.id}>
                  {service.service_name}
                </option>
              ))}
            </select>
            <p className="text-xs text-golden-gray mt-1">
              Hold Ctrl/Cmd to select multiple services that may be affected
            </p>
          </div>
        </div>

        {/* Impact Assessment */}
        <div className="space-y-4">
          <div>
            <label htmlFor="impact_description" className="block text-sm font-semibold text-golden-gray-dark mb-2">
              Impact Assessment *
            </label>
            <textarea
              id="impact_description"
              name="impact_description"
              value={assessmentData.impact_description}
              onChange={handleChange}
              disabled={!canEdit || isSubmitting}
              rows={4}
              className={`golden-input ${validationErrors.impact_description ? 'border-red-500' : ''} ${!canEdit ? 'bg-gray-50' : ''}`}
              placeholder="Describe the expected impact on users, systems, and business operations..."
            />
            {validationErrors.impact_description && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.impact_description}</p>
            )}
            <p className="text-xs text-golden-gray mt-1">
              Include user impact, system downtime, and business continuity considerations
            </p>
          </div>

          <div>
            <label htmlFor="approvers" className="block text-sm font-semibold text-golden-gray-dark mb-2">
              Management Approvers *
            </label>
            <select
              id="approvers"
              name="approvers"
              multiple
              value={assessmentData.approvers}
              onChange={handleApproversChange}
              disabled={!canEdit || isSubmitting}
              className={`golden-input ${validationErrors.approvers ? 'border-red-500' : ''} ${!canEdit ? 'bg-gray-50' : ''}`}
              size={Math.min(managementUsers.length, 4)}
            >
              {managementUsers.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name} - {user.email}
                </option>
              ))}
            </select>
            {validationErrors.approvers && (
              <p className="text-red-500 text-sm mt-1">{validationErrors.approvers}</p>
            )}
            <p className="text-xs text-golden-gray mt-1">
              Select management users who should approve this change
            </p>
          </div>

          {/* Assessment Summary */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-golden-gray-dark mb-2">Assessment Summary</h4>
            <div className="space-y-2 text-xs text-golden-gray">
              <div className="flex items-center space-x-2">
                <Shield className="h-3 w-3" />
                <span>Risk Level: {assessmentData.risk_level || 'Not set'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Package className="h-3 w-3" />
                <span>Impacted Services: {assessmentData.impacted_services.length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users className="h-3 w-3" />
                <span>Approvers: {assessmentData.approvers.length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <FileText className="h-3 w-3" />
                <span>
                  Assessments: {assessmentData.risk_description.trim() ? '✓' : '✗'} Risk, {assessmentData.impact_description.trim() ? '✓' : '✗'} Impact
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {canEdit && !isAlreadyInReview && (
        <div className="flex justify-end space-x-4 pt-4 border-t border-gray-200">
          <button
            onClick={handleSubmitAssessment}
            disabled={isSubmitting || !assessmentData.risk_description.trim() || !assessmentData.impact_description.trim()}
            className="golden-button-secondary inline-flex items-center"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save Assessment
              </>
            )}
          </button>

          <button
            onClick={handleSubmitForApproval}
            disabled={isSubmitting || !isAssessmentComplete}
            className="golden-button-primary inline-flex items-center"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Submitting...
              </>
            ) : (
              <>
                <ArrowRight className="h-4 w-4 mr-2" />
                Submit for Approval
              </>
            )}
          </button>
        </div>
      )}

      {/* Next Phase Information */}
      {isAssessmentComplete && nextPhaseInfo.canMove && nextPhaseInfo.nextPhase && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">Assessment Complete</span>
          </div>
          <p className="text-sm text-green-700">
            This change request is ready for: <strong>{nextPhaseInfo.nextPhase.title}</strong>
          </p>
          <p className="text-xs text-green-600 mt-1">
            {nextPhaseInfo.nextPhase.description}
          </p>
        </div>
      )}

      {/* Read-only Information */}
      {!canEdit && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Shield className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Assessment View</span>
          </div>
          <p className="text-sm text-blue-700">
            You are viewing the assessment in read-only mode. Only Product Managers can modify assessments for change requests in "Submitted" status.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductManagerAssessment;