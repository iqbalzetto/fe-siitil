import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useServices } from '../context/ServiceContext';
import { apiService } from '../services/apiService';
import { Search, Filter, Plus, Eye, Edit, Calendar, Server } from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import { Service, ServiceSearchRequest } from '../types';
import { ApiError, ApiErrorHandler } from '../services/errors';

const ServiceCatalogList: React.FC = () => {
  const { services, loading, error, masterData, retryLastOperation } = useServices();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    product: '',
    category: '',
    slaType: '',
    status: ''
  });
  
  // Server-side filtering state
  const [filteredServices, setFilteredServices] = useState<Service[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<ApiError | null>(null);
  const [isUsingSearch, setIsUsingSearch] = useState(false);

  // Debounce search and filters
  const [debounceTimer, setDebounceTimer] = useState<number | null>(null);

  // Apply server-side filtering
  const applyServerFilters = useCallback(async () => {
    const hasFilters = searchTerm || filters.product || filters.category || filters.slaType || filters.status;
    
    if (!hasFilters) {
      // If no filters, use the services from context (already loaded)
      setFilteredServices(services);
      setIsUsingSearch(false);
      return;
    }

    // Build search criteria
    const searchCriteria: ServiceSearchRequest = {};
    
    if (searchTerm) {
      searchCriteria.service_name = searchTerm;
    }
    
    if (filters.category) {
      searchCriteria.category = filters.category;
    }
    
    if (filters.status) {
      searchCriteria.status = filters.status;
    }

    try {
      setSearchLoading(true);
      setSearchError(null);
      setIsUsingSearch(true);

      const searchResults = await apiService.searchServices(searchCriteria);
      
      // Apply client-side filtering for fields not supported by backend search
      let results = searchResults;
      
      if (filters.product) {
        results = results.filter(service => service.product === filters.product);
      }
      
      if (filters.slaType) {
        results = results.filter(service => service.sla_type === filters.slaType);
      }

      setFilteredServices(results);
    } catch (err) {
      const apiError = ApiErrorHandler.handleApiError(err);
      setSearchError(apiError);
      console.error('Search failed:', apiError);
    } finally {
      setSearchLoading(false);
    }
  }, [searchTerm, filters, services]);

  // Debounced search effect - only trigger when there are actual filters
  useEffect(() => {
    const hasFilters = searchTerm || filters.product || filters.category || filters.slaType || filters.status;
    
    // Only apply server filters if there are actual filters to apply
    if (!hasFilters) {
      return;
    }

    // Clear existing timer
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    // Set new timer
    const timer = setTimeout(() => {
      applyServerFilters();
    }, 300); // 300ms debounce

    setDebounceTimer(timer);

    // Cleanup
    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, [searchTerm, filters]);

  // Initial load effect - use context services when no filters are active
  useEffect(() => {
    const hasFilters = searchTerm || filters.product || filters.category || filters.slaType || filters.status;
    
    if (services.length > 0 && !hasFilters && !isUsingSearch) {
      setFilteredServices(services);
    }
  }, [services, searchTerm, filters, isUsingSearch]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters(prev => ({ ...prev, [filterType]: value }));
  };

  const clearFilters = () => {
    setFilters({ product: '', category: '', slaType: '', status: '' });
    setSearchTerm('');
    setSearchError(null);
  };

  const handleRetrySearch = () => {
    applyServerFilters();
  };

  const hasActiveFilters = searchTerm || filters.product || filters.category || filters.slaType || filters.status;
  const isSearchActive = hasActiveFilters;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-golden-yellow p-3 rounded-xl">
              <Server className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">Service Catalog</h2>
              <p className="text-golden-gray">Manage and view all IT services</p>
            </div>
          </div>
          <Link
            to="/add-service"
            className="golden-button-primary inline-flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add New Service
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="golden-card p-6">
        <div className="space-y-4">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="h-5 w-5 text-golden-yellow" />
            <h3 className="text-lg font-semibold text-golden-gray-dark">Search & Filters</h3>
          </div>
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-4 top-4 h-5 w-5 text-golden-gray" />
            <input
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="golden-input pl-12"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select
              value={filters.product}
              onChange={(e) => handleFilterChange('product', e.target.value)}
              className="golden-input"
            >
              <option value="">All Products</option>
              {masterData.products.map(product => (
                <option key={product} value={product}>{product}</option>
              ))}
            </select>

            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="golden-input"
            >
              <option value="">All Categories</option>
              {masterData.categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={filters.slaType}
              onChange={(e) => handleFilterChange('slaType', e.target.value)}
              className="golden-input"
            >
              <option value="">All SLA Types</option>
              {masterData.slaTypes.map(slaType => (
                <option key={slaType} value={slaType}>{slaType}</option>
              ))}
            </select>

            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="golden-input"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Clear Filters and Filter Status */}
          <div className="flex items-center justify-between">
            <button
              onClick={clearFilters}
              className="text-sm text-golden-yellow hover:text-golden-yellow-dark font-medium transition-colors"
            >
              Clear all filters
            </button>
            
            {/* Filter Status Indicator */}
            {hasActiveFilters && (
              <div className="flex items-center space-x-2 text-sm text-golden-gray">
                <span>
                  Showing {filteredServices.length} of {services.length} service{filteredServices.length !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Error Display for Main Data Loading */}
      {error.hasError && (
        <ErrorDisplay
          error={error.error!}
          onRetry={retryLastOperation}
          className="mb-6"
        />
      )}

      {/* Error Display for Search */}
      {searchError && (
        <ErrorDisplay
          error={searchError}
          onRetry={handleRetrySearch}
          isRetrying={searchLoading}
          className="mb-6"
          variant="banner"
        />
      )}

      {/* Services Table */}
      <div className="golden-card overflow-hidden">
        {/* Loading State */}
        {(loading || searchLoading) && (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner 
              size="lg" 
              text={searchLoading ? "Searching services..." : "Loading services..."} 
            />
          </div>
        )}

        {/* Table Content */}
        {!loading && !searchLoading && (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gradient-to-r from-golden-yellow to-golden-yellow-dark">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                      Service Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                      SLA Type
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                      Last Updated
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-black uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredServices.map((service) => (
                    <tr key={service.id} className="hover:bg-yellow-50 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-golden-gray-dark">{service.service_name}</div>
                        <div className="text-sm text-golden-gray truncate max-w-xs">{service.description || 'No description'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-golden-gray-dark">
                        {service.product || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-golden-gray-dark">
                        {service.category || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                          service.sla_type === 'Critical' 
                            ? 'bg-red-100 text-red-700'
                            : service.sla_type === 'Priority'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {service.sla_type || 'Standard'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                          service.status === 'Active' 
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {service.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-golden-gray-dark">
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-2 text-golden-gray" />
                          {service.updated_at 
                            ? new Date(service.updated_at).toLocaleDateString()
                            : new Date(service.created_at).toLocaleDateString()
                          }
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-3">
                          <Link
                            to={`/service/${service.id}`}
                            className="text-golden-yellow hover:text-golden-yellow-dark p-2 rounded-lg hover:bg-yellow-50 transition-all duration-200"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <Link
                            to={`/edit-service/${service.id}`}
                            className="text-golden-gray hover:text-golden-gray-dark p-2 rounded-lg hover:bg-gray-50 transition-all duration-200"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {filteredServices.length === 0 && !error.hasError && (
              <div className="text-center py-12">
                <Server className="mx-auto h-12 w-12 text-golden-gray mb-4" />
                <p className="text-golden-gray text-lg mb-2">
                  {isSearchActive ? 'No services found matching your criteria' : 'No services available'}
                </p>
                {isSearchActive && (
                  <button
                    onClick={clearFilters}
                    className="text-golden-yellow hover:text-golden-yellow-dark font-medium"
                  >
                    Clear filters to see all services
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ServiceCatalogList;