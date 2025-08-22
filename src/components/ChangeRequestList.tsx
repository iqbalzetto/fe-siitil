import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { useAuth } from '../context/AuthContext';
import { useServices } from '../context/ServiceContext';
import { ChangeRequestTransformer } from '../services';
import { statusConfig, riskLevelConfig } from '../services/changeRequestConfig';
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  Edit, 
  Calendar, 
  FileText, 
  User, 
  Package,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle
} from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';

const ChangeRequestList: React.FC = () => {
  const { user } = useAuth();
  const { services } = useServices();
  const {
    changeRequests,
    loading,
    error,
    loadChangeRequests,
    searchChangeRequests,
    filterByServiceId,
    filterByOrganization,
    filterByRiskLevel,
    clearFilters,
    canEdit,
    clearError
  } = useChangeRequests();

  // Local state for search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    risk_level: '',
    organization: '',
    service_id: '',
    my_requests: false
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Debounced search
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Apply search when debounced term changes
  useEffect(() => {
    if (debouncedSearchTerm.trim()) {
      handleSearch();
    } else if (!debouncedSearchTerm && searchTerm === '') {
      // Clear search when search term is empty
      handleClearFilters();
    }
  }, [debouncedSearchTerm]);

  // Filter change requests based on local filters
  const filteredChangeRequests = useMemo(() => {
    return changeRequests.filter(cr => {
      const matchesStatus = !filters.status || cr.status === filters.status;
      const matchesMyRequests = !filters.my_requests || cr.created_by_user_id === user?.id.toString();
      
      return matchesStatus && matchesMyRequests;
    });
  }, [changeRequests, filters, user?.id]);

  // Handle search
  const handleSearch = useCallback(async () => {
    if (!debouncedSearchTerm.trim()) return;
    
    try {
      await searchChangeRequests({
        search: debouncedSearchTerm.trim(),
        service_id: filters.service_id ? parseInt(filters.service_id, 10) : undefined,
        organization: filters.organization || undefined,
        risk_level: filters.risk_level || undefined
      });
    } catch (error) {
      console.error('Search failed:', error);
    }
  }, [debouncedSearchTerm, filters.service_id, filters.organization, filters.risk_level, searchChangeRequests]);

  // Handle filter changes
  const handleFilterChange = async (filterType: string, value: string | boolean) => {
    const newFilters = { ...filters, [filterType]: value };
    setFilters(newFilters);

    // Apply server-side filters immediately
    if (filterType === 'service_id' && typeof value === 'string' && value) {
      try {
        await filterByServiceId(parseInt(value, 10));
      } catch (error) {
        console.error('Service ID filter failed:', error);
      }
    } else if (filterType === 'organization' && typeof value === 'string' && value) {
      try {
        await filterByOrganization(value);
      } catch (error) {
        console.error('Organization filter failed:', error);
      }
    } else if (filterType === 'risk_level' && typeof value === 'string' && value) {
      try {
        await filterByRiskLevel(value);
      } catch (error) {
        console.error('Risk level filter failed:', error);
      }
    }
  };

  // Clear all filters
  const handleClearFilters = async () => {
    setFilters({ status: '', risk_level: '', organization: '', service_id: '', my_requests: false });
    setSearchTerm('');
    setDebouncedSearchTerm('');
    
    try {
      await clearFilters();
    } catch (error) {
      console.error('Clear filters failed:', error);
    }
  };

  // Refresh data
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadChangeRequests();
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Status icon mapping
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Submitted':
        return <FileText className="h-4 w-4" />;
      case 'In Review':
        return <Clock className="h-4 w-4" />;
      case 'Approved':
        return <CheckCircle className="h-4 w-4" />;
      case 'Rejected':
        return <XCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  // Get status color from config
  const getStatusColor = (status: string) => {
    return statusConfig.colors[status as keyof typeof statusConfig.colors] || 'bg-gray-100 text-gray-700';
  };

  // Get risk color from config
  const getRiskColor = (risk: string) => {
    return riskLevelConfig.colors[risk as keyof typeof riskLevelConfig.colors] || 'bg-gray-100 text-gray-700';
  };

  // Format date
  const formatDate = (dateString: string) => {
    return ChangeRequestTransformer.formatDate(dateString);
  };

  // Get unique organizations for filter
  const organizations = useMemo(() => {
    const orgs = changeRequests
      .map(cr => cr.organization)
      .filter((org): org is string => !!org)
      .filter((org, index, arr) => arr.indexOf(org) === index)
      .sort();
    return orgs;
  }, [changeRequests]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-golden-yellow p-3 rounded-xl">
              <FileText className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">Change Requests</h2>
              <p className="text-golden-gray">
                Manage and track all change requests ({filteredChangeRequests.length} total)
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={handleRefresh}
              disabled={loading || isRefreshing}
              className="golden-button-secondary inline-flex items-center"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${(loading || isRefreshing) ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/change-request/new"
              className="golden-button-primary inline-flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Change Request
            </Link>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error.hasError && (
        <ErrorDisplay 
          error={error.error} 
          onRetry={handleRefresh}
          isRetrying={isRefreshing}
        />
      )}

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
              placeholder="Search change requests..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="golden-input pl-12"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="golden-input"
            >
              <option value="">All Status</option>
              <option value="Submitted">Submitted</option>
              <option value="In Review">In Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>

            <select
              value={filters.risk_level}
              onChange={(e) => handleFilterChange('risk_level', e.target.value)}
              className="golden-input"
            >
              <option value="">All Risk Levels</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            <select
              value={filters.organization}
              onChange={(e) => handleFilterChange('organization', e.target.value)}
              className="golden-input"
            >
              <option value="">All Organizations</option>
              {organizations.map(org => (
                <option key={org} value={org}>{org}</option>
              ))}
            </select>

            <select
              value={filters.service_id}
              onChange={(e) => handleFilterChange('service_id', e.target.value)}
              className="golden-input"
            >
              <option value="">All Services</option>
              {services.map(service => (
                <option key={service.id} value={service.id}>
                  {service.name || service.service_name}
                </option>
              ))}
            </select>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="my_requests"
                checked={filters.my_requests}
                onChange={(e) => handleFilterChange('my_requests', e.target.checked)}
                className="h-4 w-4 text-golden-yellow focus:ring-golden-yellow border-gray-300 rounded"
              />
              <label htmlFor="my_requests" className="ml-2 block text-sm font-medium text-golden-gray-dark">
                My Requests Only
              </label>
            </div>
          </div>

          {/* Clear Filters */}
          <button
            onClick={handleClearFilters}
            className="text-sm text-golden-yellow hover:text-golden-yellow-dark font-medium transition-colors"
          >
            Clear all filters
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && !isRefreshing && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      )}

      {/* Change Requests Table */}
      {!loading && (
        <div className="golden-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gradient-to-r from-golden-yellow to-golden-yellow-dark">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Change Request
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Organization
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Risk
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Requestor
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-black uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-black uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredChangeRequests.map((changeRequest) => (
                  <tr key={changeRequest.id} className="hover:bg-yellow-50 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-golden-gray-dark">
                        {changeRequest.change_title}
                      </div>
                      <div className="text-sm text-golden-gray truncate max-w-xs">
                        {changeRequest.description}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-golden-gray-dark">
                      <div className="flex items-center">
                        <Package className="h-4 w-4 mr-2 text-golden-gray" />
                        {changeRequest.organization || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {changeRequest.risk_level ? (
                        <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${getRiskColor(changeRequest.risk_level)}`}>
                          {changeRequest.risk_level}
                        </span>
                      ) : (
                        <span className="text-sm text-golden-gray">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`inline-flex items-center px-3 py-1 text-xs font-bold rounded-full ${getStatusColor(changeRequest.status)}`}>
                          {getStatusIcon(changeRequest.status)}
                          <span className="ml-1">{changeRequest.status}</span>
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-golden-gray-dark">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-golden-gray" />
                        {changeRequest.requestor_name || 'Unknown'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-golden-gray-dark">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-golden-gray" />
                        {formatDate(changeRequest.created_at)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-3">
                        <Link
                          to={`/change-request/${changeRequest.id}`}
                          className="text-golden-yellow hover:text-golden-yellow-dark p-2 rounded-lg hover:bg-yellow-50 transition-all duration-200"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        {canEdit(changeRequest) && (
                          <Link
                            to={`/change-request/edit/${changeRequest.id}`}
                            className="text-golden-gray hover:text-golden-gray-dark p-2 rounded-lg hover:bg-gray-50 transition-all duration-200"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {filteredChangeRequests.length === 0 && !loading && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-golden-gray" />
              <h3 className="mt-2 text-sm font-medium text-golden-gray-dark">No change requests found</h3>
              <p className="mt-1 text-sm text-golden-gray">
                {searchTerm || Object.values(filters).some(f => f) 
                  ? 'Try adjusting your search or filters.' 
                  : 'Get started by creating a new change request.'}
              </p>
              {!searchTerm && !Object.values(filters).some(f => f) && (
                <div className="mt-6">
                  <Link
                    to="/change-request/new"
                    className="golden-button-primary inline-flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Change Request
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChangeRequestList;