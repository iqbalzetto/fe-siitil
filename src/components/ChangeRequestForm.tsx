import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { useServices } from '../context/ServiceContext';
import { useAuth } from '../context/AuthContext';
import { ChangeRequestFormData, ChangeRequest } from '../types';
import { ChangeRequestTransformer } from '../services';
import { ArrowLeft, Save, X, FileText, Plus, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import RoleBasedField from './RoleBasedField';
import WorkflowStatus from './WorkflowStatus';
import ProductManagerAssessment from './ProductManagerAssessment';

const ChangeRequestForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const { user } = useAuth();
  const { products, services, users } = useServices();
  const {
    currentChangeRequest,
    loading,
    error,
    createChangeRequest,
    updateChangeRequest,
    loadChangeRequest,
    canEdit,
    canAddAssessment,
    canApprove,
    getFieldPermissions,
    clearError
  } = useChangeRequests();

  const isEditing = !!id;
  const changeRequestId = id ? parseInt(id, 10) : null;

  // Form state
  const [formData, setFormData] = useState<ChangeRequestFormData>({
    title: '',
    organization: '',
    product: '',
    service_id: null,
    requestor_name: user?.full_name || '',
    requestor_contact: user?.email || '',
    requestor_organization: '',
    description: '',
    justification: '',
    attachment_urls: [],
    risk_description: '',
    risk_level: null,
    impact_description: '',
    impacted_services: [],
    approvers: [],
    approve_message: ''
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Load change request data for editing
  useEffect(() => {
    if (isEditing && changeRequestId && !currentChangeRequest) {
      loadChangeRequest(changeRequestId);
    }
  }, [isEditing, changeRequestId, currentChangeRequest, loadChangeRequest]);

  // Populate form data when change request is loaded
  useEffect(() => {
    if (isEditing && currentChangeRequest) {
      const transformedData = ChangeRequestTransformer.transformToFormData(currentChangeRequest);
      setFormData(transformedData);
    }
  }, [isEditing, currentChangeRequest]);

  // Clear success message after delay
  useEffect(() => {
    if (submitSuccess) {
      const timer = setTimeout(() => setSubmitSuccess(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [submitSuccess]);

  // Form handlers
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Handle numeric fields
    if (name === 'service_id') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value ? parseInt(value, 10) : null 
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    // Clear validation error for this field
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleRiskLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as 'Low' | 'Medium' | 'High' | '';
    setFormData(prev => ({ 
      ...prev, 
      risk_level: value || null 
    }));
  };

  const handleImpactedServicesChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => parseInt(option.value, 10));
    setFormData(prev => ({ ...prev, impacted_services: selectedOptions }));
  };

  const handleApproversChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({ ...prev, approvers: selectedOptions }));
  };

  const addAttachmentUrl = () => {
    if (newAttachmentUrl.trim()) {
      setFormData(prev => ({
        ...prev,
        attachment_urls: [...prev.attachment_urls, newAttachmentUrl.trim()]
      }));
      setNewAttachmentUrl('');
    }
  };

  const removeAttachmentUrl = (index: number) => {
    setFormData(prev => ({
      ...prev,
      attachment_urls: prev.attachment_urls.filter((_, i) => i !== index)
    }));
  };

  // Form validation
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!formData.title.trim()) {
      newErrors.title = 'Change title is required';
    } else if (formData.title.length < 5) {
      newErrors.title = 'Change title must be at least 5 characters';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Change title must not exceed 200 characters';
    }

    if (!formData.requestor_name.trim()) {
      newErrors.requestor_name = 'Requestor name is required';
    }

    if (!formData.requestor_contact.trim()) {
      newErrors.requestor_contact = 'Requestor contact is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.requestor_contact)) {
      newErrors.requestor_contact = 'Please enter a valid email address';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (formData.description.length > 2000) {
      newErrors.description = 'Description must not exceed 2000 characters';
    }

    if (!formData.justification.trim()) {
      newErrors.justification = 'Justification is required';
    } else if (formData.justification.length < 10) {
      newErrors.justification = 'Justification must be at least 10 characters';
    } else if (formData.justification.length > 2000) {
      newErrors.justification = 'Justification must not exceed 2000 characters';
    }

    // Validate attachment URLs
    formData.attachment_urls.forEach((url, index) => {
      try {
        new URL(url);
      } catch {
        newErrors[`attachment_${index}`] = 'Please enter a valid URL';
      }
    });

    setValidationErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    clearError();

    try {
      if (isEditing && changeRequestId) {
        await updateChangeRequest(changeRequestId, formData);
      } else {
        await createChangeRequest(formData);
      }
      
      setSubmitSuccess(true);
      
      // Navigate after short delay to show success message
      setTimeout(() => {
        navigate('/change-requests');
      }, 1500);
      
    } catch (err) {
      console.error('Failed to submit change request:', err);
      // Error is handled by the context
    } finally {
      setIsSubmitting(false);
    }
  };

  // Permission checks using the new system
  const fieldPermissions = currentChangeRequest ? getFieldPermissions(currentChangeRequest) : null;
  const canEditBasicFields = !isEditing || (fieldPermissions?.basicFields.editable ?? false);
  const canEditAssessmentFields = fieldPermissions?.assessmentFields.editable ?? false;
  const canEditApprovalFields = fieldPermissions?.approvalFields.editable ?? false;

  // Get management users for approvers
  const managementUsers = users.filter(user => user.role === 'Management');

  // Loading state
  if (loading && isEditing && !currentChangeRequest) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="p-3 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
            disabled={isSubmitting}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="bg-golden-yellow p-3 rounded-xl">
            <FileText className="h-6 w-6 text-black" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-golden-gray-dark">
              {isEditing ? 'Edit Change Request' : 'New Change Request'}
            </h2>
            <p className="text-golden-gray">
              {isEditing ? 'Modify change request details' : 'Create a new change request'}
            </p>
          </div>
        </div>
      </div>

      {/* Success Message */}
      {submitSuccess && (
        <div className="golden-card p-4 bg-green-50 border-green-200">
          <div className="flex items-center space-x-2 text-green-700">
            <CheckCircle className="h-5 w-5" />
            <span className="font-medium">
              Change request {isEditing ? 'updated' : 'created'} successfully!
            </span>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error.hasError && (
        <ErrorDisplay 
          error={error.error} 
          onRetry={() => clearError()}
          className="mb-6"
        />
      )}

      {/* Workflow Status - only show when editing */}
      {isEditing && currentChangeRequest && (
        <WorkflowStatus 
          changeRequest={currentChangeRequest} 
          showActions={true}
          className="golden-card p-6"
        />
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <RoleBasedField 
          changeRequest={currentChangeRequest || {} as ChangeRequest}
          fieldType="basic"
          showPermissionInfo={isEditing}
          className="golden-card p-6"
        >
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Request Information</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="title" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Change Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                className={`golden-input ${validationErrors.title ? 'border-red-500' : ''} ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Enter change request title"
              />
              {validationErrors.title && (
                <p className="text-red-500 text-sm mt-1 font-medium">{validationErrors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="organization" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Organization
              </label>
              <input
                type="text"
                id="organization"
                name="organization"
                value={formData.organization}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                className={`golden-input ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Enter organization name"
              />
            </div>

            <div>
              <label htmlFor="product" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Product
              </label>
              <input
                type="text"
                id="product"
                name="product"
                value={formData.product}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                className={`golden-input ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label htmlFor="service_id" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Related Service
              </label>
              <select
                id="service_id"
                name="service_id"
                value={formData.service_id || ''}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                className={`golden-input ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
              >
                <option value="">Select a service (optional)</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.service_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="requestor_name" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Requestor Name *
              </label>
              <input
                type="text"
                id="requestor_name"
                name="requestor_name"
                value={formData.requestor_name}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                className={`golden-input ${validationErrors.requestor_name ? 'border-red-500' : ''} ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Enter requestor name"
              />
              {validationErrors.requestor_name && (
                <p className="text-red-500 text-sm mt-1 font-medium">{validationErrors.requestor_name}</p>
              )}
            </div>

            <div>
              <label htmlFor="requestor_contact" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Requestor Contact *
              </label>
              <input
                type="email"
                id="requestor_contact"
                name="requestor_contact"
                value={formData.requestor_contact}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                className={`golden-input ${validationErrors.requestor_contact ? 'border-red-500' : ''} ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Enter email address"
              />
              {validationErrors.requestor_contact && (
                <p className="text-red-500 text-sm mt-1 font-medium">{validationErrors.requestor_contact}</p>
              )}
            </div>
          </div>

          {/* Highlighted Description and Justification Section */}
          <div className="bg-yellow-50 border border-golden-yellow rounded-lg p-6 space-y-6">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-1 h-6 bg-golden-yellow rounded-full"></div>
              <h4 className="text-lg font-semibold text-golden-gray-dark">Change Details</h4>
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-semibold text-golden-gray-dark mb-3">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                rows={4}
                className={`golden-input ${validationErrors.description ? 'border-red-500' : ''} ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Provide a detailed description of the change request..."
              />
              {validationErrors.description && (
                <p className="text-red-500 text-sm mt-1 font-medium">{validationErrors.description}</p>
              )}
            </div>

            <div>
              <label htmlFor="justification" className="block text-sm font-semibold text-golden-gray-dark mb-3">
                Justification *
              </label>
              <textarea
                id="justification"
                name="justification"
                value={formData.justification}
                onChange={handleChange}
                disabled={!canEditBasicFields || isSubmitting}
                rows={4}
                className={`golden-input ${validationErrors.justification ? 'border-red-500' : ''} ${!canEditBasicFields ? 'bg-gray-50' : ''}`}
                placeholder="Explain the business case and necessity for this change..."
              />
              {validationErrors.justification && (
                <p className="text-red-500 text-sm mt-1 font-medium">{validationErrors.justification}</p>
              )}
            </div>
          </div>

          {/* Attachments */}
          <div className="mt-6">
            <label className="block text-sm font-semibold text-golden-gray-dark mb-2">
              Attachment URLs
            </label>
            <div className="space-y-2">
              {formData.attachment_urls.map((url, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="url"
                    value={url}
                    disabled
                    className="golden-input flex-1 bg-gray-50"
                  />
                  {canEditBasicFields && !isSubmitting && (
                    <button
                      type="button"
                      onClick={() => removeAttachmentUrl(index)}
                      className="p-2 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50 transition-all duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                  {validationErrors[`attachment_${index}`] && (
                    <p className="text-red-500 text-sm">{validationErrors[`attachment_${index}`]}</p>
                  )}
                </div>
              ))}
              {canEditBasicFields && !isSubmitting && (
                <div className="flex items-center space-x-2">
                  <input
                    type="url"
                    value={newAttachmentUrl}
                    onChange={(e) => setNewAttachmentUrl(e.target.value)}
                    className="golden-input flex-1"
                    placeholder="Enter attachment URL"
                  />
                  <button
                    type="button"
                    onClick={addAttachmentUrl}
                    className="golden-button-secondary inline-flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>
        </RoleBasedField>

        {/* Product Manager Assessment Section */}
        {(canEditAssessmentFields || (currentChangeRequest && (currentChangeRequest.risk_description || currentChangeRequest.impact_description))) && (
          <ProductManagerAssessment
            changeRequest={currentChangeRequest || {} as ChangeRequest}
            onAssessmentComplete={() => {
              // Refresh the change request data after assessment
              if (currentChangeRequest) {
                loadChangeRequest(currentChangeRequest.id);
              }
            }}
            className="golden-card p-6"
          />
        )}

        {/* Management Decision Section */}
        {(canEditApprovalFields || (currentChangeRequest && currentChangeRequest.approve_message)) && (
          <RoleBasedField 
            changeRequest={currentChangeRequest || {} as ChangeRequest}
            fieldType="approval"
            showPermissionInfo={isEditing}
            className="golden-card p-6"
          >
            <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">
              Management Decision
            </h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="approve_message" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Decision Message
                </label>
                <textarea
                  id="approve_message"
                  name="approve_message"
                  value={formData.approve_message}
                  onChange={handleChange}
                  disabled={!canEditApprovalFields || isSubmitting}
                  rows={3}
                  className={`golden-input ${!canEditApprovalFields ? 'bg-gray-50' : ''}`}
                  placeholder="Provide feedback or instructions"
                />
              </div>
            </div>
          </RoleBasedField>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={isSubmitting}
            className="golden-button-secondary flex items-center"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !canEditBasicFields}
            className="golden-button-primary flex items-center"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {isEditing ? 'Update Change Request' : 'Submit Change Request'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangeRequestForm;