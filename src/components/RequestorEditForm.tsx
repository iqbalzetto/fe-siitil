import React, { useState, useEffect } from 'react';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { useAuth } from '../context/AuthContext';
import { ChangeRequest, ChangeRequestFormData } from '../types';
import { ChangeRequestTransformer } from '../services';
import { 
  Edit3, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle, 
  FileText,
  User,
  Mail,
  Building,
  Plus,
  Trash2
} from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';

interface RequestorEditFormProps {
  changeRequest: ChangeRequest;
  onEditComplete?: () => void;
  onCancel?: () => void;
  className?: string;
}

const RequestorEditForm: React.FC<RequestorEditFormProps> = ({
  changeRequest,
  onEditComplete,
  onCancel,
  className = ''
}) => {
  const { user } = useAuth();
  const { 
    updateChangeRequest, 
    canEdit, 
    getFieldPermissions,
    loading 
  } = useChangeRequests();

  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Form data state
  const [formData, setFormData] = useState<ChangeRequestFormData>({
    title: changeRequest.change_title,
    organization: changeRequest.organization || '',
    product: changeRequest.product || '',
    service_id: changeRequest.service_id,
    requestor_name: changeRequest.requestor_name || '',
    requestor_contact: changeRequest.requestor_contact || '',
    requestor_organization: changeRequest.requestor_organization || '',
    description: changeRequest.description || '',
    justification: changeRequest.justification || '',
    attachment_urls: changeRequest.attachment ? 
      ChangeRequestTransformer.parseAttachmentUrls(changeRequest.attachment) : [],
    risk_description: changeRequest.risk_description || '',
    risk_level: changeRequest.risk_level,
    impact_description: changeRequest.impact_description || '',
    impacted_services: changeRequest.impacted_services,
    approvers: changeRequest.approvers,
    approve_message: changeRequest.approve_message || ''
  });

  const [originalData, setOriginalData] = useState(formData);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');

  const canEditRequest = canEdit(changeRequest);
  const fieldPermissions = getFieldPermissions(changeRequest);
  const canEditBasicFields = fieldPermissions.basicFields.editable;

  // Check if user is the requestor
  const isRequestor = changeRequest.created_by_user_id === user?.id.toString();

  // Update form data when change request changes
  useEffect(() => {
    const newFormData = ChangeRequestTransformer.transformToFormData(changeRequest);
    setFormData(newFormData);
    setOriginalData(newFormData);
  }, [changeRequest]);

  // Check for changes
  useEffect(() => {
    const hasFormChanges = JSON.stringify(formData) !== JSON.stringify(originalData);
    setHasChanges(hasFormChanges);
  }, [formData, originalData]);

  // Handle form field changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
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

  // Handle attachment management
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

  // Validate form data
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Required field validation
    if (!formData.title.trim()) {
      errors.title = 'Change title is required';
    } else if (formData.title.length < 5) {
      errors.title = 'Change title must be at least 5 characters';
    } else if (formData.title.length > 200) {
      errors.title = 'Change title must not exceed 200 characters';
    }

    if (!formData.requestor_name.trim()) {
      errors.requestor_name = 'Requestor name is required';
    }

    if (!formData.requestor_contact.trim()) {
      errors.requestor_contact = 'Requestor contact is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.requestor_contact)) {
      errors.requestor_contact = 'Please enter a valid email address';
    }

    if (!formData.description.trim()) {
      errors.description = 'Description is required';
    } else if (formData.description.length < 10) {
      errors.description = 'Description must be at least 10 characters';
    } else if (formData.description.length > 2000) {
      errors.description = 'Description must not exceed 2000 characters';
    }

    if (!formData.justification.trim()) {
      errors.justification = 'Justification is required';
    } else if (formData.justification.length < 10) {
      errors.justification = 'Justification must be at least 10 characters';
    } else if (formData.justification.length > 2000) {
      errors.justification = 'Justification must not exceed 2000 characters';
    }

    // Validate attachment URLs
    formData.attachment_urls.forEach((url, index) => {
      try {
        new URL(url);
      } catch {
        errors[`attachment_${index}`] = 'Please enter a valid URL';
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Start editing
  const handleStartEdit = () => {
    setIsEditing(true);
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setFormData(originalData);
    setValidationErrors({});
    setHasChanges(false);
    setIsEditing(false);
    if (onCancel) {
      onCancel();
    }
  };

  // Save changes
  const handleSaveChanges = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Only send the basic fields that requestors can edit
      const updateData: Partial<ChangeRequestFormData> = {
        title: formData.title,
        organization: formData.organization,
        product: formData.product,
        service_id: formData.service_id,
        requestor_name: formData.requestor_name,
        requestor_contact: formData.requestor_contact,
        requestor_organization: formData.requestor_organization,
        description: formData.description,
        justification: formData.justification,
        attachment_urls: formData.attachment_urls
      };

      await updateChangeRequest(changeRequest.id, updateData);
      
      setIsEditing(false);
      setHasChanges(false);
      
      if (onEditComplete) {
        onEditComplete();
      }
    } catch (error) {
      console.error('Failed to save changes:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check if change request can be edited
  const canEditNow = canEditBasicFields && isRequestor && changeRequest.status === 'Submitted';

  if (!canEditNow && !isEditing) {
    return (
      <div className={`bg-blue-50 border border-blue-200 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-medium text-blue-800">Edit Restrictions</span>
        </div>
        <p className="text-sm text-blue-700 mt-1">
          {!isRequestor 
            ? "You can only edit your own change requests"
            : changeRequest.status !== 'Submitted'
            ? "Change requests can only be edited in 'Submitted' status"
            : "You don't have permission to edit this change request"
          }
        </p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Edit Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 p-2 rounded-lg">
            <Edit3 className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-golden-gray-dark">
              {isEditing ? 'Edit Change Request' : 'Requestor Information'}
            </h3>
            <p className="text-sm text-golden-gray">
              {isEditing 
                ? 'Make changes to your change request details'
                : 'You can edit this change request while it\'s in "Submitted" status'
              }
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {!isEditing ? (
          <button
            onClick={handleStartEdit}
            disabled={!canEditNow}
            className="golden-button-primary inline-flex items-center"
          >
            <Edit3 className="h-4 w-4 mr-2" />
            Edit Request
          </button>
        ) : (
          <div className="flex space-x-2">
            <button
              onClick={handleCancelEdit}
              disabled={isSubmitting}
              className="golden-button-secondary inline-flex items-center"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </button>
            <button
              onClick={handleSaveChanges}
              disabled={isSubmitting || !hasChanges}
              className="golden-button-primary inline-flex items-center"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" className="mr-2" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Changes Indicator */}
      {isEditing && hasChanges && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <span className="text-sm font-medium text-orange-800">Unsaved Changes</span>
          </div>
          <p className="text-sm text-orange-700 mt-1">
            You have unsaved changes. Remember to save before leaving this page.
          </p>
        </div>
      )}

      {/* Edit Form */}
      {isEditing ? (
        <div className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
                disabled={isSubmitting}
                className={`golden-input ${validationErrors.title ? 'border-red-500' : ''}`}
                placeholder="Enter change request title"
              />
              {validationErrors.title && (
                <p className="text-red-500 text-sm mt-1">{validationErrors.title}</p>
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
                disabled={isSubmitting}
                className="golden-input"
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
                disabled={isSubmitting}
                className="golden-input"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label htmlFor="requestor_organization" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Requestor Organization
              </label>
              <input
                type="text"
                id="requestor_organization"
                name="requestor_organization"
                value={formData.requestor_organization}
                onChange={handleChange}
                disabled={isSubmitting}
                className="golden-input"
                placeholder="Enter your organization"
              />
            </div>
          </div>

          {/* Requestor Information */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-blue-800 mb-3 flex items-center">
              <User className="h-4 w-4 mr-2" />
              Requestor Information
            </h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div>
                <label htmlFor="requestor_name" className="block text-sm font-semibold text-blue-800 mb-2">
                  Your Name *
                </label>
                <input
                  type="text"
                  id="requestor_name"
                  name="requestor_name"
                  value={formData.requestor_name}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={`golden-input ${validationErrors.requestor_name ? 'border-red-500' : ''}`}
                  placeholder="Enter your full name"
                />
                {validationErrors.requestor_name && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.requestor_name}</p>
                )}
              </div>

              <div>
                <label htmlFor="requestor_contact" className="block text-sm font-semibold text-blue-800 mb-2">
                  Your Email *
                </label>
                <input
                  type="email"
                  id="requestor_contact"
                  name="requestor_contact"
                  value={formData.requestor_contact}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className={`golden-input ${validationErrors.requestor_contact ? 'border-red-500' : ''}`}
                  placeholder="Enter your email address"
                />
                {validationErrors.requestor_contact && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.requestor_contact}</p>
                )}
              </div>
            </div>
          </div>

          {/* Change Details */}
          <div className="bg-yellow-50 border border-golden-yellow rounded-lg p-4">
            <h4 className="text-sm font-semibold text-golden-gray-dark mb-3 flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              Change Details
            </h4>
            <div className="space-y-4">
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  rows={4}
                  className={`golden-input ${validationErrors.description ? 'border-red-500' : ''}`}
                  placeholder="Provide a detailed description of the change request..."
                />
                {validationErrors.description && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.description}</p>
                )}
              </div>

              <div>
                <label htmlFor="justification" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Justification *
                </label>
                <textarea
                  id="justification"
                  name="justification"
                  value={formData.justification}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  rows={4}
                  className={`golden-input ${validationErrors.justification ? 'border-red-500' : ''}`}
                  placeholder="Explain the business case and necessity for this change..."
                />
                {validationErrors.justification && (
                  <p className="text-red-500 text-sm mt-1">{validationErrors.justification}</p>
                )}
              </div>
            </div>
          </div>

          {/* Attachments */}
          <div>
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
                  <button
                    type="button"
                    onClick={() => removeAttachmentUrl(index)}
                    disabled={isSubmitting}
                    className="p-2 text-red-600 hover:text-red-800 rounded-lg hover:bg-red-50 transition-all duration-200"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  {validationErrors[`attachment_${index}`] && (
                    <p className="text-red-500 text-sm">{validationErrors[`attachment_${index}`]}</p>
                  )}
                </div>
              ))}
              <div className="flex items-center space-x-2">
                <input
                  type="url"
                  value={newAttachmentUrl}
                  onChange={(e) => setNewAttachmentUrl(e.target.value)}
                  disabled={isSubmitting}
                  className="golden-input flex-1"
                  placeholder="Enter attachment URL"
                />
                <button
                  type="button"
                  onClick={addAttachmentUrl}
                  disabled={isSubmitting}
                  className="golden-button-secondary inline-flex items-center"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Read-only View */
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-golden-gray-dark">Title:</span>
              <p className="text-golden-gray mt-1">{changeRequest.change_title}</p>
            </div>
            <div>
              <span className="font-medium text-golden-gray-dark">Organization:</span>
              <p className="text-golden-gray mt-1">{changeRequest.organization || 'Not specified'}</p>
            </div>
            <div>
              <span className="font-medium text-golden-gray-dark">Requestor:</span>
              <p className="text-golden-gray mt-1">{changeRequest.requestor_name}</p>
            </div>
            <div>
              <span className="font-medium text-golden-gray-dark">Contact:</span>
              <p className="text-golden-gray mt-1">{changeRequest.requestor_contact}</p>
            </div>
          </div>
        </div>
      )}

      {/* Edit Guidelines */}
      {canEditNow && !isEditing && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">Edit Available</span>
          </div>
          <p className="text-sm text-green-700">
            You can edit this change request because:
          </p>
          <ul className="text-sm text-green-700 mt-1 ml-4 list-disc">
            <li>You are the original requestor</li>
            <li>The change request is in "Submitted" status</li>
            <li>No assessment has been started yet</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default RequestorEditForm;