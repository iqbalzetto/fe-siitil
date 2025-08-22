import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { useAuth } from '../context/AuthContext';
import { useServices } from '../context/ServiceContext';
import { ChangeRequestTransformer } from '../services';
import { statusConfig, riskLevelConfig } from '../services/changeRequestConfig';
import { 
  ArrowLeft, 
  Edit, 
  Calendar, 
  User, 
  Package, 
  FileText, 
  Clock, 
  CheckCircle, 
  ExternalLink, 
  MessageSquare, 
  Send,
  XCircle,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  ChevronLeft,
  Paperclip,
  Download,
  History,
  UserCheck

} from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import ErrorDisplay from './ErrorDisplay';
import WorkflowStatus from './WorkflowStatus';
import ProductManagerAssessment from './ProductManagerAssessment';
import RequestorEditForm from './RequestorEditForm';
import UnsavedChangesWarning from './UnsavedChangesWarning';
import ManagementApprovalWorkflow from './ManagementApprovalWorkflow';
import ApprovalDecisionHistory from './ApprovalDecisionHistory';

const ChangeRequestDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { services } = useServices();
  const {
    currentChangeRequest,
    comments,
    loading,
    error,
    loadChangeRequest,
    loadComments,
    addComment,
    updateComment,
    deleteComment,

    canEdit,
    canRequestorEdit,
    hasUnsavedChanges,
    clearError
  } = useChangeRequests();

  const changeRequestId = id ? parseInt(id, 10) : null;
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [activeTab, setActiveTab] = useState<'assessment' | 'history'>('assessment');

  const [isCommentsExpanded, setIsCommentsExpanded] = useState(true);
  useEffect(() => {
    if (changeRequestId) {
      loadChangeRequest(changeRequestId);
      loadComments(changeRequestId);
    }
  }, [changeRequestId, loadChangeRequest, loadComments]);

  // Handle comment submission
  const handleAddComment = async () => {
    if (!newComment.trim() || !changeRequestId) return;

    setIsSubmittingComment(true);
    try {
      await addComment(changeRequestId, newComment.trim());
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  // Handle comment editing
  const handleEditComment = (commentId: number, currentText: string) => {
    setEditingCommentId(commentId);
    setEditingCommentText(currentText);
  };

  const handleSaveEditComment = async () => {
    if (!editingCommentText.trim() || !editingCommentId) return;

    try {
      await updateComment(editingCommentId, editingCommentText.trim());
      setEditingCommentId(null);
      setEditingCommentText('');
    } catch (error) {
      console.error('Failed to update comment:', error);
    }
  };

  const handleCancelEditComment = () => {
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  // Handle comment deletion
  const handleDeleteComment = async (commentId: number) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
      await deleteComment(commentId);
    } catch (error) {
      console.error('Failed to delete comment:', error);
    }
  };



  // Handle key press for comments
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleAddComment();
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Submitted':
        return <FileText className="h-5 w-5" />;
      case 'In Review':
        return <Clock className="h-5 w-5" />;
      case 'Approved':
        return <CheckCircle className="h-5 w-5" />;
      case 'Rejected':
        return <XCircle className="h-5 w-5" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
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
    return ChangeRequestTransformer.formatDateTime(dateString);
  };

  // Get impacted services
  const impactedServices = currentChangeRequest?.impacted_services
    ? services.filter(service => currentChangeRequest.impacted_services.includes(service.id))
    : [];

  // Parse attachment URLs
  const attachmentUrls = currentChangeRequest?.attachment 
    ? ChangeRequestTransformer.parseAttachmentUrls(currentChangeRequest.attachment)
    : [];

  // Loading state
  if (loading && !currentChangeRequest) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Not found state
  if (!loading && !currentChangeRequest) {
    return (
      <div className="text-center py-12">
        <FileText className="mx-auto h-12 w-12 text-golden-gray" />
        <h3 className="mt-2 text-lg font-medium text-golden-gray-dark">Change request not found</h3>
        <p className="mt-1 text-sm text-golden-gray">
          The change request you're looking for doesn't exist or has been removed.
        </p>
        <div className="mt-6">
          <Link to="/change-requests" className="golden-button-primary">
            Back to Change Requests
          </Link>
        </div>
      </div>
    );
  }

  if (!currentChangeRequest) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Content - Left Column */}
        <div className="flex-1 space-y-6">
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
                <FileText className="h-6 w-6 text-black" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-golden-gray-dark">
                  {currentChangeRequest.change_title}
                </h2>
                <p className="text-golden-gray font-medium">
                  Change Request #{currentChangeRequest.id}
                  {currentChangeRequest.organization && (
                    <span className="ml-2">• {currentChangeRequest.organization}</span>
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {canEdit(currentChangeRequest) && (
                <Link
                  to={`/change-request/edit/${currentChangeRequest.id}`}
                  className="golden-button-secondary inline-flex items-center"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              )}
              {/* Comments Toggle Button */}
              <button
                onClick={() => setIsCommentsExpanded(!isCommentsExpanded)}
                className="golden-button-secondary inline-flex items-center lg:hidden"
                title={isCommentsExpanded ? 'Hide Comments' : 'Show Comments'}
              >
                <MessageSquare className="h-4 w-4 mr-2" />
                {isCommentsExpanded ? 'Hide' : 'Show'} Comments
              </button>
            </div>
          </div>
        </div>

      {/* Error Display */}
      {error.hasError && (
        <ErrorDisplay 
          error={error.error} 
          onRetry={() => clearError()}
        />
      )}

      {/* Requestor Edit Form */}
      {canRequestorEdit(currentChangeRequest) && (
        <RequestorEditForm
          changeRequest={currentChangeRequest}
          onEditComplete={() => {
            // Refresh the change request data after edit
            loadChangeRequest(currentChangeRequest.id);
          }}
          className="golden-card p-6"
        />
      )}

      {/* Description and Justification */}
      <div className="golden-card p-6">
        <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Change Details</h3>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-golden-gray-dark mb-2">Description</label>
            <p className="text-golden-gray-dark bg-gray-50 p-4 rounded-lg">
              {currentChangeRequest.description || 'No description provided'}
            </p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-golden-gray-dark mb-2">Justification</label>
            <p className="text-golden-gray-dark bg-gray-50 p-4 rounded-lg">
              {currentChangeRequest.justification || 'No justification provided'}
            </p>
          </div>
          
          {/* Attachments within Change Details */}
          <div>
            <label className="block text-sm font-semibold text-golden-gray-dark mb-2 flex items-center">
              <Paperclip className="h-4 w-4 mr-2" />
              Attachments {attachmentUrls.length > 0 && `(${attachmentUrls.length})`}
            </label>
            {attachmentUrls.length > 0 ? (
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                {attachmentUrls.map((url, index) => {
                  const fileName = url.split('/').pop() || `Attachment_${index + 1}`;
                  const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';
                  
                  return (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:border-golden-yellow transition-colors"
                    >
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="flex-shrink-0 mr-3">
                          <div className="w-8 h-8 bg-golden-yellow/10 rounded-lg flex items-center justify-center">
                            <Paperclip className="h-4 w-4 text-golden-yellow" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-golden-gray-dark truncate" title={fileName}>
                            {fileName}
                          </p>
                          <p className="text-xs text-golden-gray uppercase">
                            {fileExtension && `${fileExtension} file`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-3">
                        <button
                          onClick={() => window.open(url, '_blank')}
                          className="p-2 text-golden-yellow hover:text-golden-yellow-dark hover:bg-golden-yellow/10 rounded-lg transition-colors"
                          title="View attachment"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </button>
                        <a
                          href={url}
                          download
                          className="p-2 text-golden-yellow hover:text-golden-yellow-dark hover:bg-golden-yellow/10 rounded-lg transition-colors"
                          title="Download attachment"
                        >
                          <Download className="h-4 w-4" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-gray-50 p-4 rounded-lg text-center">
                <Paperclip className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-golden-gray">No attachments available</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Assessment & History Tabs */}
      {((currentChangeRequest.status === 'Submitted' || currentChangeRequest.risk_description || currentChangeRequest.impact_description) || true) && (
        <div className="golden-card">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6 pt-6" aria-label="Tabs">
              <button
                onClick={() => setActiveTab('assessment')}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'assessment'
                    ? 'border-golden-yellow text-golden-yellow'
                    : 'border-transparent text-golden-gray hover:text-golden-gray-dark hover:border-gray-300'
                }`}
              >
                <UserCheck className="h-4 w-4 inline mr-2" />
                Product Manager Assessment
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'history'
                    ? 'border-golden-yellow text-golden-yellow'
                    : 'border-transparent text-golden-gray hover:text-golden-gray-dark hover:border-gray-300'
                }`}
              >
                <History className="h-4 w-4 inline mr-2" />
                Decision History
              </button>
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'assessment' && (
              <ProductManagerAssessment
                changeRequest={currentChangeRequest}
                onAssessmentComplete={() => {
                  // Refresh the change request data after assessment
                  loadChangeRequest(currentChangeRequest.id);
                }}
                className=""
              />
            )}
            
            {activeTab === 'history' && (
              <ApprovalDecisionHistory
                changeRequest={currentChangeRequest}
                className=""
              />
            )}
          </div>
        </div>
      )}

      {/* Impacted Services */}
      {impactedServices.length > 0 && (
        <div className="golden-card p-6">
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Impacted Services</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {impactedServices.map(service => (
              <div key={service.id} className="flex items-center p-3 bg-gray-50 rounded-lg">
                <Package className="h-4 w-4 mr-2 text-golden-gray" />
                <span className="text-sm font-medium text-golden-gray-dark">
                  {service.service_name}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Approval Message */}
      {currentChangeRequest.approve_message && (
        <div className="golden-card p-6">
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-4">Management Decision</h3>
          <p className="text-golden-gray-dark bg-gray-50 p-4 rounded-lg">
            {currentChangeRequest.approve_message}
          </p>
        </div>
      )}
      </div>

      {/* Right Column - Status, Workflow & Comments */}
      <div className={`w-full lg:w-80 xl:w-96 space-y-4 transition-all duration-300 ${
        !isCommentsExpanded ? 'hidden lg:block lg:w-12 xl:w-12' : ''
      }`}>
        
        {/* Management Approval Workflow - Only for Management Users */}
        {isCommentsExpanded && user?.role === 'Management' && (
          <div className="golden-card p-4">
            <ManagementApprovalWorkflow
              changeRequest={currentChangeRequest}
              onApprovalComplete={() => {
                // Refresh the change request data after approval/rejection
                loadChangeRequest(currentChangeRequest.id);
              }}
              className=""
            />
          </div>
        )}
        
        {/* Workflow Status - Compact Version */}
        {isCommentsExpanded && (
          <div className="golden-card p-4">
            <WorkflowStatus 
              changeRequest={currentChangeRequest} 
              showActions={false}
              className=""
            />
          </div>
        )}

        {/* Status Overview - Compact Version */}
        {isCommentsExpanded && (
          <div className="golden-card p-4">
            <h3 className="text-sm font-semibold text-golden-gray-dark mb-3 flex items-center">
              <CheckCircle className="h-4 w-4 mr-2" />
              Status Overview
            </h3>
            <div className="space-y-3">
              {/* Current Status */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-golden-gray">Status</span>
                  <span className={`inline-flex items-center px-2 py-1 text-xs font-bold rounded-full ${getStatusColor(currentChangeRequest.status)}`}>
                    {getStatusIcon(currentChangeRequest.status)}
                    <span className="ml-1">{currentChangeRequest.status}</span>
                  </span>
                </div>
              </div>

              {/* Risk Level */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-golden-gray">Risk Level</span>
                  {currentChangeRequest.risk_level ? (
                    <span className={`inline-flex px-2 py-1 text-xs font-bold rounded-full ${getRiskColor(currentChangeRequest.risk_level)}`}>
                      {currentChangeRequest.risk_level}
                    </span>
                  ) : (
                    <span className="text-xs text-golden-gray">Not assessed</span>
                  )}
                </div>
              </div>

              {/* Requestor */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-golden-gray">Requestor</span>
                  <div className="flex items-center text-xs text-golden-gray-dark">
                    <User className="h-3 w-3 mr-1 text-golden-gray" />
                    <span className="truncate max-w-24" title={currentChangeRequest.requestor_name || 'Unknown'}>
                      {currentChangeRequest.requestor_name || 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Created Date */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-golden-gray">Created</span>
                  <div className="flex items-center text-xs text-golden-gray-dark">
                    <Calendar className="h-3 w-3 mr-1 text-golden-gray" />
                    <span>{formatDate(currentChangeRequest.created_at)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Comments Section */}
        <div className={`golden-card p-6 sticky top-4 lg:top-6 ${!isCommentsExpanded ? 'lg:p-3' : ''}`}>
          {!isCommentsExpanded ? (
            // Collapsed state - show only toggle button on desktop
            <div className="hidden lg:flex justify-center">
              <button
                onClick={() => setIsCommentsExpanded(true)}
                className="p-2 text-golden-gray hover:text-golden-yellow transition-colors rounded-lg hover:bg-golden-yellow/10"
                title="Show Comments"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            </div>
          ) : (
            // Expanded state - show full comments
            <>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-golden-gray-dark flex items-center">
                  <MessageSquare className="h-5 w-5 mr-2" />
                  Comments ({comments.length})
                </h3>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => loadComments(currentChangeRequest.id)}
                    className="text-golden-yellow hover:text-golden-yellow-dark transition-colors"
                    title="Refresh comments"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setIsCommentsExpanded(false)}
                    className="text-golden-gray hover:text-golden-yellow transition-colors hidden lg:block"
                    title="Hide Comments"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setIsCommentsExpanded(false)}
                    className="text-golden-gray hover:text-golden-yellow transition-colors lg:hidden"
                    title="Hide Comments"
                  >
                    <XCircle className="h-4 w-4" />
                  </button>
                </div>
              </div>

        {/* Add Comment */}
        <div className="mb-6">
          <div className="flex space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-golden-yellow rounded-full flex items-center justify-center text-black font-semibold text-sm">
                {user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
              </div>
            </div>
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={handleKeyPress}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-golden-yellow focus:border-golden-yellow"
                placeholder="Add a comment... (Ctrl+Enter to submit)"
              />
              <div className="mt-2 flex justify-end">
                <button
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || isSubmittingComment}
                  className="golden-button-primary inline-flex items-center disabled:opacity-50"
                >
                  {isSubmittingComment ? (
                    <>
                      <LoadingSpinner size="sm" className="mr-2" />
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Post Comment
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          {comments.map(comment => (
            <div key={comment.id} className="flex space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center text-gray-700 font-semibold text-sm">
                  {comment.author_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                </div>
              </div>
              <div className="flex-1">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-golden-gray-dark">
                        {comment.author_name || 'Unknown User'}
                      </span>
                      {comment.author_role && (
                        <span className="text-xs bg-golden-yellow text-black px-2 py-1 rounded-full">
                          {comment.author_role}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-golden-gray">
                        {formatDate(comment.created_at)}
                      </span>
                      {comment.user_id === user?.id && (
                        <div className="flex space-x-1">
                          <button
                            onClick={() => handleEditComment(comment.id, comment.message)}
                            className="text-golden-yellow hover:text-golden-yellow-dark text-xs"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-red-600 hover:text-red-800 text-xs"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  {editingCommentId === comment.id ? (
                    <div className="space-y-2">
                      <textarea
                        value={editingCommentText}
                        onChange={(e) => setEditingCommentText(e.target.value)}
                        rows={2}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSaveEditComment}
                          className="text-xs bg-golden-yellow text-black px-2 py-1 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEditComment}
                          className="text-xs bg-gray-300 text-gray-700 px-2 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-golden-gray-dark text-sm">{comment.message}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {comments.length === 0 && (
            <div className="text-center py-8">
              <MessageSquare className="mx-auto h-8 w-8 text-golden-gray" />
              <p className="mt-2 text-sm text-golden-gray">No comments yet</p>
              <p className="text-xs text-golden-gray">Be the first to add a comment</p>
            </div>
          )}
        </div>
            </>
          )}
        </div>
      </div>
      </div>

      {/* Unsaved Changes Warning - Full Width */}
      <UnsavedChangesWarning
        hasUnsavedChanges={hasUnsavedChanges(currentChangeRequest.id)}
        changeRequestId={currentChangeRequest.id}
      />
    </div>
  );
};

export default ChangeRequestDetails;