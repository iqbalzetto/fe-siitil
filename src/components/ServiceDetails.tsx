import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import { apiService } from '../services/apiService';
import { Service } from '../types';
import { ApiError, ApiErrorHandler } from '../services/errors';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import { ArrowLeft, Edit, Calendar, User, Package, Tag, Shield, Server, Info, Clock, FileText } from 'lucide-react';

const ServiceDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getService } = useServices();
  
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    const fetchService = async () => {
      if (!id) {
        setError({
          type: 'validation',
          message: 'Service ID is required',
        });
        setLoading(false);
        return;
      }

      const numericId = parseInt(id, 10);
      if (isNaN(numericId)) {
        setError({
          type: 'validation',
          message: 'Invalid service ID format',
        });
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // First try to get from local context (faster)
        const localService = getService(numericId);
        if (localService) {
          setService(localService);
          setLoading(false);
          return;
        }

        // If not in local context, fetch from API
        const fetchedService = await apiService.getServiceById(numericId);
        setService(fetchedService);
      } catch (err) {
        const apiError = ApiErrorHandler.handleApiError(err);
        setError(apiError);
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id, getService]);

  const handleRetry = () => {
    if (id) {
      const numericId = parseInt(id, 10);
      if (!isNaN(numericId)) {
        // Force refetch from API
        const fetchService = async () => {
          try {
            setLoading(true);
            setError(null);
            const fetchedService = await apiService.getServiceById(numericId);
            setService(fetchedService);
          } catch (err) {
            const apiError = ApiErrorHandler.handleApiError(err);
            setError(apiError);
          } finally {
            setLoading(false);
          }
        };
        fetchService();
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" text="Loading service details..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="golden-card p-6">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="p-3 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">Service Details</h2>
            </div>
          </div>
          <ErrorDisplay
            error={error}
            onRetry={handleRetry}
            className="mt-4"
          />
        </div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="space-y-6">
        <div className="golden-card p-6">
          <div className="flex items-center space-x-4 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="p-3 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">Service Not Found</h2>
            </div>
          </div>
          <div className="text-center py-8">
            <Server className="h-16 w-16 text-golden-gray mx-auto mb-4" />
            <p className="text-golden-gray text-lg mb-4">The requested service could not be found.</p>
            <div className="space-x-4">
              <button
                onClick={handleRetry}
                className="golden-button-secondary"
              >
                Try Again
              </button>
              <Link to="/" className="golden-button-primary">
                Back to Service Catalog
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }



  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="p-3 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="bg-golden-yellow p-3 rounded-xl">
              <Server className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">{service.service_name}</h2>
              <p className="text-golden-gray font-medium">{service.product || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Link
              to={`/edit-service/${service.id}`}
              className="golden-button-primary inline-flex items-center"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Service
            </Link>
          </div>
          </div>
        </div>

      {/* Service Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="golden-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Info className="h-5 w-5 text-golden-yellow" />
              <h3 className="text-lg font-semibold text-golden-gray-dark">Service Overview</h3>
            </div>
            <div className="prose prose-sm max-w-none">
              <p className="text-golden-gray leading-relaxed">{service.description || 'No description available.'}</p>
            </div>
          </div>

          <div className="golden-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Package className="h-5 w-5 text-golden-yellow" />
              <h3 className="text-lg font-semibold text-golden-gray-dark">Service Code</h3>
            </div>
            <div className="prose prose-sm max-w-none">
              <p className="text-golden-gray leading-relaxed font-mono text-lg">{service.service_code}</p>
            </div>
          </div>

          {service.request_procedure && (
            <div className="golden-card p-6">
              <div className="flex items-center space-x-2 mb-4">
                <FileText className="h-5 w-5 text-golden-yellow" />
                <h3 className="text-lg font-semibold text-golden-gray-dark">Request Procedure</h3>
              </div>
              <div className="prose prose-sm max-w-none">
                <pre className="text-golden-gray leading-relaxed whitespace-pre-wrap font-sans">{service.request_procedure}</pre>
              </div>
            </div>
          )}

          {/* Service Updates */}
          {service.updates && (
            <div className="golden-card p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Clock className="h-5 w-5 text-golden-yellow" />
                <h3 className="text-lg font-semibold text-golden-gray-dark">Service Updates</h3>
              </div>
              <div className="prose prose-sm max-w-none">
                <p className="text-golden-gray leading-relaxed whitespace-pre-wrap">{service.updates}</p>
              </div>
            </div>
          )}

          {/* Change Requests */}
          <div className="golden-card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5 text-golden-yellow" />
                <h3 className="text-lg font-semibold text-golden-gray-dark">Change Requests</h3>
              </div>
            </div>
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-golden-gray mx-auto mb-3" />
              <p className="text-golden-gray">Change requests are now managed at the product level.</p>
              <Link
                to="/change-requests"
                className="mt-3 text-golden-yellow hover:text-golden-yellow-dark font-medium inline-block"
              >
                View all change requests
              </Link>
            </div>
          </div>

          {service.dependencies && service.dependencies.length > 0 && (
            <div className="golden-card p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Tag className="h-5 w-5 text-golden-yellow" />
                <h3 className="text-lg font-semibold text-golden-gray-dark">Dependencies</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {service.dependencies.map((dependency, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center px-4 py-2 bg-yellow-50 text-golden-yellow text-sm font-medium rounded-full border border-yellow-200"
                  >
                    {dependency}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Side Information */}
        <div className="space-y-6">
          <div className="golden-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Info className="h-5 w-5 text-golden-yellow" />
              <h3 className="text-lg font-semibold text-golden-gray-dark">Service Details</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-golden-gray flex items-center font-medium">
                  <Package className="h-4 w-4 mr-2 text-golden-yellow" />
                  Product
                </span>
                <span className="text-sm font-semibold text-golden-gray-dark">{service.product || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-golden-gray flex items-center font-medium">
                  <Tag className="h-4 w-4 mr-2 text-golden-yellow" />
                  Category
                </span>
                <span className="text-sm font-semibold text-golden-gray-dark">{service.category || 'N/A'}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-golden-gray flex items-center font-medium">
                  <Shield className="h-4 w-4 mr-2 text-golden-yellow" />
                  SLA Type
                </span>
                <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                  service.sla_type === 'Critical' 
                    ? 'bg-red-100 text-red-700'
                    : service.sla_type === 'Priority'
                    ? 'bg-orange-100 text-orange-700'
                    : 'bg-green-100 text-green-700'
                }`}>
                  {service.sla_type || 'Standard'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-golden-gray font-medium">Status</span>
                <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                  service.status === 'Active' 
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-700'
                }`}>
                  {service.status}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-golden-gray flex items-center font-medium">
                  <User className="h-4 w-4 mr-2 text-golden-yellow" />
                  Service Owner
                </span>
                <span className="text-sm font-semibold text-golden-gray-dark">{service.service_owner || 'N/A'}</span>
              </div>

              {service.organization && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-golden-gray flex items-center font-medium">
                    <Package className="h-4 w-4 mr-2 text-golden-yellow" />
                    Organization
                  </span>
                  <span className="text-sm font-semibold text-golden-gray-dark">{service.organization}</span>
                </div>
              )}
            </div>
          </div>

          <div className="golden-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Calendar className="h-5 w-5 text-golden-yellow" />
              <h3 className="text-lg font-semibold text-golden-gray-dark">Timeline</h3>
            </div>
            <div className="space-y-3">
              {service.updated_at && (
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 text-golden-yellow mr-3" />
                  <div>
                    <p className="text-sm font-semibold text-golden-gray-dark">Last Updated</p>
                    <p className="text-sm text-golden-gray">{new Date(service.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>
              )}
              <div className="flex items-center">
                <Calendar className="h-4 w-4 text-golden-yellow mr-3" />
                <div>
                  <p className="text-sm font-semibold text-golden-gray-dark">Created</p>
                  <p className="text-sm text-golden-gray">{new Date(service.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetails;