import React, { useState } from 'react';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { useAuth } from '../context/AuthContext';
import { ChangeRequest } from '../types';
import { 
  ThumbsUp, 
  ThumbsDown, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  MessageSquare,
  Clock,
  Shield,
  FileText,
  User
} from 'lucide-react';
import LoadingSpinner from './LoadingSpinner';
import AssessmentStatusIndicator from './AssessmentStatusIndicator';

interface ManagementApprovalWorkflowProps {
  changeRequest: ChangeRequest;
  onApprovalComplete?: () => void;
  className?: string;
}

const ManagementApprovalWorkflow: React.FC<ManagementApprovalWorkflowProps> = ({
  changeRequest,
  onApprovalComplete,
  className = ''
}) => {
  const { user } = useAuth();
  const { 
    approveChangeRequest, 
    rejectChangeRequest, 
    canApprove,
    getWorkflowPhase,
    isAssessmentComplete,
    loading 
  } = useChangeRequests();

  const [showApprovalForm, setShowApprovalForm] = useState(false);
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [approvalMessage, setApprovalMessage] = useState('');
  const [rejectionMessage, setRejectionMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const canApproveRequest = canApprove(changeRequest);
  const workflowPhase = getWorkflowPhase(changeRequest);
  const assessmentComplete = isAssessmentComplete(changeRequest);
  const isInReview = changeRequest.status === 'In Review';
  const isCompleted = changeRequest.status === 'Approved' || changeRequest.status === 'Rejected';

  // Handle approval
  const handleApprove = async () => {
    setIsSubmitting(true);
    setValidationErrors({});

    try {
      await approveChangeRequest(changeRequest.id, approvalMessage.trim() || undefined);
      setShowApprovalForm(false);
      setApprovalMessage('');
      
      if (onApprovalComplete) {
        onApprovalComplete();
      }
    } catch (error) {
      console.error('Failed to approve change request:', error);
      setValidationErrors({ approval: 'Failed to approve change request. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle rejection
  const handleReject = async () => {
    if (!rejectionMessage.trim()) {
      setValidationErrors({ rejection: 'Rejection reason is required' });
      return;
    }

    setIsSubmitting(true);
    setValidationErrors({});

    try {
      await rejectChangeRequest(changeRequest.id, rejectionMessage.trim());
      setShowRejectionForm(false);
      setRejectionMessage('');
      
      if (onApprovalComplete) {
        onApprovalComplete();
      }
    } catch (error) {
      console.error('Failed to reject change request:', error);
      setValidationErrors({ rejection: 'Failed to reject change request. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get status icon and color
  const getStatusDisplay = () => {
    switch (changeRequest.status) {
      case 'Approved':
        return {
          icon: <CheckCircle className="h-5 w-5 text-green-600" />,
          text: 'Approved',
          color: 'bg-green-100 text-green-700 border-green-200'
        };
      case 'Rejected':
        return {
          icon: <XCircle className="h-5 w-5 text-red-600" />,
          text: 'Rejected',
          color: 'bg-red-100 text-red-700 border-red-200'
        };
      case 'In Review':
        return {
          icon: <Clock className="h-5 w-5 text-orange-600" />,
          text: 'Awaiting Approval',
          color: 'bg-orange-100 text-orange-700 border-orange-200'
        };
      default:
        return {
          icon: <AlertTriangle className="h-5 w-5 text-gray-600" />,
          text: 'Not Ready',
          color: 'bg-gray-100 text-gray-700 border-gray-200'
        };
    }
  };

  const statusDisplay = getStatusDisplay();

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Approval Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-purple-100 p-2 rounded-lg">
            <Shield className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-golden-gray-dark">
              Management Approval
            </h3>
            <p className="text-sm text-golden-gray">
              {workflowPhase.description}
            </p>
          </div>
        </div>
        
        {/* Status Display */}
        <div className={`inline-flex items-center px-3 py-2 rounded-lg border ${statusDisplay.color}`}>
          {statusDisplay.icon}
          <span className="ml-2 text-sm font-medium">{statusDisplay.text}</span>
        </div>
      </div>

      {/* Assessment Status Check */}
      {!assessmentComplete && !isCompleted && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">Assessment Required</span>
          </div>
          <p className="text-sm text-yellow-700">
            This change request cannot be approved until the product manager completes the risk and impact assessment.
          </p>
          <AssessmentStatusIndicator 
            changeRequest={changeRequest}
            showDetails={false}
            className="mt-3"
          />
        </div>
      )}

      {/* Ready for Approval */}
      {assessmentComplete && isInReview && canApproveRequest && !isCompleted && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">Ready for Approval</span>
          </div>
          <p className="text-sm text-green-700">
            This change request has been assessed and is ready for your approval decision.
          </p>
          
          {/* Assessment Summary */}
          <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-green-800">Risk Level:</span>
              <span className="ml-2 text-green-700">{changeRequest.risk_level || 'Not specified'}</span>
            </div>
            <div>
              <span className="font-medium text-green-800">Impacted Services:</span>
              <span className="ml-2 text-green-700">{changeRequest.impacted_services.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* Approval Actions */}
      {canApproveRequest && isInReview && !isCompleted && (
        <div className="flex justify-center space-x-4">
          <button
            onClick={() => setShowApprovalForm(true)}
            disabled={isSubmitting}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center"
          >
            <ThumbsUp className="h-5 w-5 mr-2" />
            Approve Change Request
          </button>
          
          <button
            onClick={() => setShowRejectionForm(true)}
            disabled={isSubmitting}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center"
          >
            <ThumbsDown className="h-5 w-5 mr-2" />
            Reject Change Request
          </button>
        </div>
      )}

      {/* Approval Form */}
      {showApprovalForm && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <h4 className="text-lg font-semibold text-green-800">Approve Change Request</h4>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-green-800 mb-2">
                Approval Message (Optional)
              </label>
              <textarea
                value={approvalMessage}
                onChange={(e) => setApprovalMessage(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Add any comments, instructions, or conditions for this approval..."
              />
              <p className="text-xs text-green-600 mt-1">
                This message will be visible to all stakeholders
              </p>
            </div>

            {validationErrors.approval && (
              <p className="text-red-600 text-sm">{validationErrors.approval}</p>
            )}

            <div className="flex space-x-3">
              <button
                onClick={handleApprove}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Approving...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm Approval
                  </>
                )}
              </button>
              
              <button
                onClick={() => {
                  setShowApprovalForm(false);
                  setApprovalMessage('');
                  setValidationErrors({});
                }}
                disabled={isSubmitting}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Form */}
      {showRejectionForm && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center space-x-2 mb-4">
            <XCircle className="h-5 w-5 text-red-600" />
            <h4 className="text-lg font-semibold text-red-800">Reject Change Request</h4>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-red-800 mb-2">
                Rejection Reason *
              </label>
              <textarea
                value={rejectionMessage}
                onChange={(e) => {
                  setRejectionMessage(e.target.value);
                  if (validationErrors.rejection) {
                    setValidationErrors(prev => ({ ...prev, rejection: '' }));
                  }
                }}
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 ${
                  validationErrors.rejection ? 'border-red-500' : 'border-red-300'
                }`}
                placeholder="Please provide a detailed reason for rejecting this change request..."
                required
              />
              <p className="text-xs text-red-600 mt-1">
                A detailed rejection reason is required and will be visible to all stakeholders
              </p>
            </div>

            {validationErrors.rejection && (
              <p className="text-red-600 text-sm">{validationErrors.rejection}</p>
            )}

            <div className="flex space-x-3">
              <button
                onClick={handleReject}
                disabled={isSubmitting || !rejectionMessage.trim()}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 mr-2" />
                    Confirm Rejection
                  </>
                )}
              </button>
              
              <button
                onClick={() => {
                  setShowRejectionForm(false);
                  setRejectionMessage('');
                  setValidationErrors({});
                }}
                disabled={isSubmitting}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Completed Status Display */}
      {isCompleted && (
        <div className={`rounded-lg p-6 ${
          changeRequest.status === 'Approved' 
            ? 'bg-green-50 border border-green-200' 
            : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center space-x-3 mb-4">
            {changeRequest.status === 'Approved' ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <XCircle className="h-6 w-6 text-red-600" />
            )}
            <div>
              <h4 className={`text-lg font-semibold ${
                changeRequest.status === 'Approved' ? 'text-green-800' : 'text-red-800'
              }`}>
                Change Request {changeRequest.status}
              </h4>
              <p className={`text-sm ${
                changeRequest.status === 'Approved' ? 'text-green-700' : 'text-red-700'
              }`}>
                Management decision has been recorded
              </p>
            </div>
          </div>

          {/* Decision Message */}
          {changeRequest.approve_message && (
            <div className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center space-x-2 mb-2">
                <MessageSquare className="h-4 w-4 text-golden-gray" />
                <span className="text-sm font-medium text-golden-gray-dark">Management Decision</span>
              </div>
              <p className="text-sm text-golden-gray-dark">
                {changeRequest.approve_message}
              </p>
            </div>
          )}

          {/* Decision Details */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-golden-gray" />
              <span className="text-golden-gray">Decided by: {user?.full_name || 'Management'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-golden-gray" />
              <span className="text-golden-gray">
                Decision made: {new Date(changeRequest.updated_at || changeRequest.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Permission Information */}
      {!canApproveRequest && !isCompleted && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Shield className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Approval Permissions</span>
          </div>
          <p className="text-sm text-blue-700">
            {user?.role !== 'Management' && user?.role !== 'Administrator'
              ? "Only Management users can approve change requests."
              : changeRequest.status !== 'In Review'
              ? "Change requests can only be approved when they are in 'In Review' status."
              : "This change request is not ready for approval."
            }
          </p>
        </div>
      )}

      {/* Assessment Details for Management Review */}
      {isInReview && (changeRequest.risk_description || changeRequest.impact_description) && (
        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-semibold text-golden-gray-dark mb-3 flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            Assessment Summary for Review
          </h4>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
            {changeRequest.risk_description && (
              <div>
                <span className="font-medium text-golden-gray-dark">Risk Assessment:</span>
                <p className="text-golden-gray mt-1 bg-white p-2 rounded border">
                  {changeRequest.risk_description}
                </p>
              </div>
            )}
            {changeRequest.impact_description && (
              <div>
                <span className="font-medium text-golden-gray-dark">Impact Assessment:</span>
                <p className="text-golden-gray mt-1 bg-white p-2 rounded border">
                  {changeRequest.impact_description}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagementApprovalWorkflow;