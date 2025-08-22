import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import { useToast } from './ToastContainer';
import { ArrowLeft, Save, X, Server, Edit3, Plus, Trash2, Calendar, ExternalLink } from 'lucide-react';
import { ServiceFormData, ServiceUpdate } from '../types';
import LoadingSpinner from './LoadingSpinner';
import { ApiError } from '../services/errors';

const ServiceForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { addService, updateService, getService, masterData, loading } = useServices();
  const { showSuccess, showError } = useToast();
  const isEditing = !!id;
  const serviceId = id ? parseInt(id, 10) : undefined;

  const [formData, setFormData] = useState<ServiceFormData>({
    service_name: '',
    service_code: '',
    product: '',
    description: '',
    category: '',
    sla_type: '',
    status: 'Active',
    service_owner: '',
    dependencies: [],
    request_procedure: '',
    updates: '',
    organization: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingService, setIsLoadingService] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [editingUpdate, setEditingUpdate] = useState<ServiceUpdate | null>(null);
  const [newUpdate, setNewUpdate] = useState<Omit<ServiceUpdate, 'id'>>({
    title: '',
    description: '',
    status: 'Planned',
    date: new Date(),
    referenceLink: ''
  });
  const [serviceUpdates, setServiceUpdates] = useState<ServiceUpdate[]>([]);

  useEffect(() => {
    const loadServiceData = async () => {
      if (isEditing && serviceId) {
        setIsLoadingService(true);
        try {
          const service = getService(serviceId);
          if (service) {
            setFormData({
              service_name: service.service_name,
              service_code: service.service_code,
              product: service.product || '',
              description: service.description || '',
              category: service.category || '',
              sla_type: service.sla_type || '',
              status: (service.status as 'Active' | 'Inactive') || 'Active',
              service_owner: service.service_owner || '',
              dependencies: service.dependencies || [],
              request_procedure: service.request_procedure || '',
              updates: service.updates || '',
              organization: service.organization || ''
            });

            // Parse updates if they exist as a JSON string
            if (service.updates) {
              try {
                const parsedUpdates = JSON.parse(service.updates);
                if (Array.isArray(parsedUpdates)) {
                  setServiceUpdates(parsedUpdates);
                }
              } catch (e) {
                // If updates is not valid JSON, treat as empty array
                setServiceUpdates([]);
              }
            }
          } else {
            showError('Service not found');
            navigate('/');
          }
        } catch (error) {
          showError('Failed to load service data');
          navigate('/');
        } finally {
          setIsLoadingService(false);
        }
      }
    };

    loadServiceData();
  }, [isEditing, serviceId, getService, showError, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleDependencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
    setFormData(prev => ({
      ...prev,
      dependencies: selectedOptions
    }));
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    setNewUpdate(prev => ({
      ...prev,
      [name]: type === 'date' ? new Date(value) : value
    }));
  };

  const addUpdate = () => {
    if (!newUpdate.title.trim()) return;
    
    const update: ServiceUpdate = {
      ...newUpdate,
      id: Date.now().toString(),
      referenceLink: newUpdate.referenceLink || undefined
    };
    
    setServiceUpdates(prev => [...prev, update]);
    
    setNewUpdate({
      title: '',
      description: '',
      status: 'Planned',
      date: new Date(),
      referenceLink: ''
    });
    
    setShowUpdateModal(false);
  };

  const editUpdate = (update: ServiceUpdate) => {
    setEditingUpdate(update);
    setNewUpdate({
      title: update.title,
      description: update.description || '',
      status: update.status,
      date: update.date,
      referenceLink: update.referenceLink || ''
    });
    setShowUpdateModal(true);
  };

  const updateExistingUpdate = () => {
    if (!editingUpdate || !newUpdate.title.trim()) return;
    
    const updatedUpdate: ServiceUpdate = {
      ...editingUpdate,
      ...newUpdate,
      referenceLink: newUpdate.referenceLink || undefined
    };
    
    setServiceUpdates(prev => prev.map(update => 
      update.id === editingUpdate.id ? updatedUpdate : update
    ));
    
    setEditingUpdate(null);
    setNewUpdate({
      title: '',
      description: '',
      status: 'Planned',
      date: new Date(),
      referenceLink: ''
    });
    
    setShowUpdateModal(false);
  };

  const deleteUpdate = (updateId: string) => {
    setServiceUpdates(prev => prev.filter(update => update.id !== updateId));
  };

  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setEditingUpdate(null);
    setNewUpdate({
      title: '',
      description: '',
      status: 'Planned',
      date: new Date(),
      referenceLink: ''
    });
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.service_name.trim()) newErrors.service_name = 'Service name is required';
    if (!formData.service_code.trim()) newErrors.service_code = 'Service code is required';
    if (!formData.product) newErrors.product = 'Product is required';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.sla_type) newErrors.sla_type = 'SLA type is required';
    if (!formData.service_owner) newErrors.service_owner = 'Service owner is required';
    if (!formData.request_procedure.trim()) newErrors.request_procedure = 'Request procedure is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      // Prepare form data with updates as JSON string
      const submissionData: ServiceFormData = {
        ...formData,
        updates: serviceUpdates.length > 0 ? JSON.stringify(serviceUpdates) : ''
      };

      let createdOrUpdatedService;
      if (isEditing && serviceId) {
        createdOrUpdatedService = await updateService(serviceId, submissionData);
        showSuccess('Service updated successfully');
      } else {
        createdOrUpdatedService = await addService(submissionData);
        showSuccess('Service created successfully');
      }

      // Redirect to the service detail page
      if (createdOrUpdatedService?.id) {
        navigate(`/service/${createdOrUpdatedService.id}`);
      } else {
        // Fallback to service list if no ID is returned
        navigate('/');
      }
    } catch (error) {
      console.error('Form submission error:', error);
      
      // Handle API validation errors
      if (error && typeof error === 'object' && 'type' in error) {
        const apiError = error as ApiError;
        
        if (apiError.type === 'validation' && apiError.details) {
          // Display field-specific validation errors
          setErrors(apiError.details);
          showError('Please fix the validation errors and try again');
        } else {
          // Display generic error message
          showError(apiError.message || 'Failed to save service');
        }
      } else {
        showError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const allDependencies = ['Active Directory', 'Exchange Server', 'Firewall', 'Certificate Authority', 'ServiceNow', 'Monitoring Tools', 'Database Server', 'Web Server', 'Load Balancer'];

  // Show loading spinner while loading service data in edit mode
  if (isLoadingService) {
    return (
      <div className="space-y-6">
        <div className="golden-card p-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="p-3 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="bg-golden-yellow p-3 rounded-xl">
              <Edit3 className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">Loading Service...</h2>
              <p className="text-golden-gray">Please wait while we load the service data</p>
            </div>
          </div>
        </div>
        <div className="golden-card p-12">
          <LoadingSpinner size="lg" text="Loading service data..." className="text-golden-gray" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate(-1)}
            className="p-3 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="bg-golden-yellow p-3 rounded-xl">
            {isEditing ? <Edit3 className="h-6 w-6 text-black" /> : <Server className="h-6 w-6 text-black" />}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-golden-gray-dark">
              {isEditing ? 'Edit Service' : 'Add New Service'}
            </h2>
            <p className="text-golden-gray">
              {isEditing ? 'Update service information' : 'Create a new service entry'}
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="golden-card p-6">
            <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Basic Information</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="service_name" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Service Name *
                </label>
                <input
                  type="text"
                  id="service_name"
                  name="service_name"
                  value={formData.service_name}
                  onChange={handleChange}
                  className={`golden-input ${
                    errors.service_name ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter service name"
                  disabled={isSubmitting || isLoadingService}
                />
                {errors.service_name && <p className="text-red-500 text-sm mt-1 font-medium">{errors.service_name}</p>}
              </div>

              <div>
                <label htmlFor="service_code" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Service Code *
                </label>
                <input
                  type="text"
                  id="service_code"
                  name="service_code"
                  value={formData.service_code}
                  onChange={handleChange}
                  className={`golden-input ${
                    errors.service_code ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter service code"
                  disabled={isSubmitting || isLoadingService}
                />
                {errors.service_code && <p className="text-red-500 text-sm mt-1 font-medium">{errors.service_code}</p>}
              </div>

              <div>
                <label htmlFor="product" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Product *
                </label>
                <select
                  id="product"
                  name="product"
                  value={formData.product}
                  onChange={handleChange}
                  className={`golden-input ${
                    errors.product ? 'border-red-500' : ''
                  }`}
                  disabled={isSubmitting || isLoadingService}
                >
                  <option value="">Select a product</option>
                  {masterData.products.map(product => (
                    <option key={product} value={product}>{product}</option>
                  ))}
                </select>
                {errors.product && <p className="text-red-500 text-sm mt-1 font-medium">{errors.product}</p>}
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className={`golden-input ${
                    errors.description ? 'border-red-500' : ''
                  }`}
                  placeholder="Enter service description"
                  disabled={isSubmitting || isLoadingService}
                />
                {errors.description && <p className="text-red-500 text-sm mt-1 font-medium">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="category" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={`golden-input ${
                      errors.category ? 'border-red-500' : ''
                    }`}
                    disabled={isSubmitting || isLoadingService}
                  >
                    <option value="">Select category</option>
                    {masterData.categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  {errors.category && <p className="text-red-500 text-sm mt-1 font-medium">{errors.category}</p>}
                </div>

                <div>
                  <label htmlFor="sla_type" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                    SLA Type *
                  </label>
                  <select
                    id="sla_type"
                    name="sla_type"
                    value={formData.sla_type}
                    onChange={handleChange}
                    className={`golden-input ${
                      errors.sla_type ? 'border-red-500' : ''
                    }`}
                    disabled={isSubmitting || isLoadingService}
                  >
                    <option value="">Select SLA type</option>
                    {masterData.slaTypes.map(slaType => (
                      <option key={slaType} value={slaType}>{slaType}</option>
                    ))}
                  </select>
                  {errors.sla_type && <p className="text-red-500 text-sm mt-1 font-medium">{errors.sla_type}</p>}
                </div>
              </div>
            </div>
          </div>

          {/* Service Management */}
          <div className="golden-card p-6">
            <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Service Management</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="service_owner" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Service Owner *
                </label>
                <select
                  id="service_owner"
                  name="service_owner"
                  value={formData.service_owner}
                  onChange={handleChange}
                  className={`golden-input ${
                    errors.service_owner ? 'border-red-500' : ''
                  }`}
                  disabled={isSubmitting || isLoadingService}
                >
                  <option value="">Select service owner</option>
                  {masterData.serviceOwners.map(owner => (
                    <option key={owner} value={owner}>{owner}</option>
                  ))}
                </select>
                {errors.service_owner && <p className="text-red-500 text-sm mt-1 font-medium">{errors.service_owner}</p>}
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="golden-input"
                  disabled={isSubmitting || isLoadingService}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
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
                  className="golden-input"
                  placeholder="Enter organization"
                  disabled={isSubmitting || isLoadingService}
                />
              </div>

              <div>
                <label htmlFor="dependencies" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                  Dependencies (Optional)
                </label>
                <select
                  id="dependencies"
                  name="dependencies"
                  multiple
                  value={formData.dependencies}
                  onChange={handleDependencyChange}
                  className="golden-input"
                  size={4}
                  disabled={isSubmitting || isLoadingService}
                >
                  {allDependencies.map(dependency => (
                    <option key={dependency} value={dependency}>{dependency}</option>
                  ))}
                </select>
                <p className="text-sm text-golden-gray mt-1">Hold Ctrl/Cmd to select multiple dependencies</p>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Information */}
        <div className="golden-card p-6">
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Detailed Information</h3>
          <div className="space-y-4">
            <div>
              <label htmlFor="request_procedure" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Request Procedure *
              </label>
              <textarea
                id="request_procedure"
                name="request_procedure"
                value={formData.request_procedure}
                onChange={handleChange}
                rows={6}
                className={`golden-input ${
                  errors.request_procedure ? 'border-red-500' : ''
                }`}
                placeholder="Describe the step-by-step procedure for requesting this service"
                disabled={isSubmitting || isLoadingService}
              />
              {errors.request_procedure && <p className="text-red-500 text-sm mt-1 font-medium">{errors.request_procedure}</p>}
            </div>

            <div>
              <label htmlFor="updates" className="block text-sm font-semibold text-golden-gray-dark mb-2">
                Updates (Optional)
              </label>
              <textarea
                id="updates"
                name="updates"
                value={formData.updates}
                onChange={handleChange}
                rows={4}
                className="golden-input"
                placeholder="Enter any additional updates or notes about this service"
                disabled={isSubmitting || isLoadingService}
              />
            </div>
          </div>
        </div>

        {/* Service Updates */}
        <div className="golden-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-golden-gray-dark">Service Updates</h3>
            <button
              type="button"
              onClick={() => setShowUpdateModal(true)}
              className="golden-button-secondary inline-flex items-center text-sm"
              disabled={isSubmitting || isLoadingService}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Update
            </button>
          </div>
          
          {serviceUpdates.length > 0 ? (
            <div className="space-y-3">
              {serviceUpdates
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((update) => (
                  <div key={update.id} className="border border-yellow-100 rounded-lg p-4 bg-yellow-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-semibold text-golden-gray-dark">{update.title}</h4>
                          <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${
                            update.status === 'Completed' ? 'bg-green-100 text-green-700' :
                            update.status === 'In Progress' ? 'bg-orange-100 text-orange-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {update.status}
                          </span>
                        </div>
                        {update.description && (
                          <p className="text-golden-gray text-sm mb-2">{update.description}</p>
                        )}
                        <div className="flex items-center space-x-4 text-sm text-golden-gray">
                          <div className="flex items-center">
                            <Calendar className="h-4 w-4 mr-1" />
                            {update.date.toLocaleDateString()}
                          </div>
                          {update.referenceLink && (
                            <div className="flex items-center">
                              <ExternalLink className="h-4 w-4 mr-1" />
                              <span className="truncate max-w-xs">{update.referenceLink}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <button
                          type="button"
                          onClick={() => editUpdate(update)}
                          className="p-2 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-white transition-all duration-200"
                          disabled={isSubmitting || isLoadingService}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteUpdate(update.id)}
                          className="p-2 text-golden-gray hover:text-red-600 rounded-lg hover:bg-white transition-all duration-200"
                          disabled={isSubmitting || isLoadingService}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-center py-8 text-golden-gray">
              <p>No updates added yet. Click "Add Update" to create the first update.</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="golden-button-secondary flex items-center"
            disabled={isSubmitting}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </button>
          <button
            type="submit"
            className="golden-button-primary flex items-center"
            disabled={isSubmitting || isLoadingService}
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                {isEditing ? 'Updating...' : 'Creating...'}
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                {isEditing ? 'Update Service' : 'Create Service'}
              </>
            )}
          </button>
        </div>
      </form>

      {/* Update Modal */}
      {showUpdateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-golden-gray-dark">
                  {editingUpdate ? 'Edit Update' : 'Add New Update'}
                </h3>
                <button
                  onClick={closeUpdateModal}
                  className="p-2 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-golden-gray-dark mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={newUpdate.title}
                    onChange={handleUpdateChange}
                    className="golden-input"
                    placeholder="Enter update title"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-golden-gray-dark mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={newUpdate.description}
                    onChange={handleUpdateChange}
                    rows={3}
                    className="golden-input"
                    placeholder="Enter update description (optional)"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-golden-gray-dark mb-2">
                      Status
                    </label>
                    <select
                      name="status"
                      value={newUpdate.status}
                      onChange={handleUpdateChange}
                      className="golden-input"
                    >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-golden-gray-dark mb-2">
                      Date
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={newUpdate.date.toISOString().split('T')[0]}
                      onChange={handleUpdateChange}
                      className="golden-input"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-golden-gray-dark mb-2">
                    Reference Link
                  </label>
                  <input
                    type="url"
                    name="referenceLink"
                    value={newUpdate.referenceLink}
                    onChange={handleUpdateChange}
                    className="golden-input"
                    placeholder="https://example.com (optional)"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={closeUpdateModal}
                  className="golden-button-secondary"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={editingUpdate ? updateExistingUpdate : addUpdate}
                  disabled={!newUpdate.title.trim()}
                  className="golden-button-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingUpdate ? 'Update' : 'Add Update'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ServiceForm;