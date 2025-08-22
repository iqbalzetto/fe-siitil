import React from 'react';
import { ChangeRequest } from '../types';
import { ChangeRequestTransformer } from '../services';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  Calendar,
  MessageSquare,
  Shield,
  AlertTriangle
} from 'lucide-react';

interface ApprovalDecisionHistoryProps {
  changeRequest: ChangeRequest;
  className?: string;
}

interface DecisionEvent {
  id: string;
  type: 'submitted' | 'assessed' | 'approved' | 'rejected' | 'returned';
  timestamp: string;
  actor: string;
  message?: string;
  details?: Record<string, any>;
}

const ApprovalDecisionHistory: React.FC<ApprovalDecisionHistoryProps> = ({
  changeRequest,
  className = ''
}) => {
  // Generate decision history from change request data
  const generateDecisionHistory = (): DecisionEvent[] => {
    const events: DecisionEvent[] = [];

    // Initial submission
    events.push({
      id: 'submitted',
      type: 'submitted',
      timestamp: changeRequest.created_at,
      actor: changeRequest.requestor_name || 'Unknown Requestor',
      message: 'Change request submitted for review'
    });

    // Assessment completion (if assessment exists)
    if (changeRequest.risk_description || changeRequest.impact_description) {
      events.push({
        id: 'assessed',
        type: 'assessed',
        timestamp: changeRequest.updated_at || changeRequest.created_at,
        actor: 'Product Manager',
        message: 'Risk and impact assessment completed',
        details: {
          risk_level: changeRequest.risk_level,
          impacted_services: changeRequest.impacted_services.length,
          approvers: changeRequest.approvers.length
        }
      });
    }

    // Final decision (if completed)
    if (changeRequest.status === 'Approved' || changeRequest.status === 'Rejected') {
      events.push({
        id: 'decision',
        type: changeRequest.status === 'Approved' ? 'approved' : 'rejected',
        timestamp: changeRequest.updated_at || changeRequest.created_at,
        actor: 'Management',
        message: changeRequest.approve_message || `Change request ${changeRequest.status.toLowerCase()}`
      });
    }

    return events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  };

  const decisionHistory = generateDecisionHistory();

  const getEventIcon = (type: DecisionEvent['type']) => {
    switch (type) {
      case 'submitted':
        return <MessageSquare className="h-4 w-4 text-blue-600" />;
      case 'assessed':
        return <Shield className="h-4 w-4 text-orange-600" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-600" />;
      case 'returned':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getEventColor = (type: DecisionEvent['type']) => {
    switch (type) {
      case 'submitted':
        return 'border-blue-200 bg-blue-50';
      case 'assessed':
        return 'border-orange-200 bg-orange-50';
      case 'approved':
        return 'border-green-200 bg-green-50';
      case 'rejected':
        return 'border-red-200 bg-red-50';
      case 'returned':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getEventTitle = (type: DecisionEvent['type']) => {
    switch (type) {
      case 'submitted':
        return 'Request Submitted';
      case 'assessed':
        return 'Assessment Completed';
      case 'approved':
        return 'Request Approved';
      case 'rejected':
        return 'Request Rejected';
      case 'returned':
        return 'Request Returned';
      default:
        return 'Event';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return ChangeRequestTransformer.formatDateTime(timestamp);
  };

  if (decisionHistory.length <= 1) {
    return null; // Don't show history if only submission event exists
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <h4 className="text-lg font-semibold text-golden-gray-dark flex items-center">
        <Clock className="h-5 w-5 mr-2" />
        Decision History
      </h4>

      <div className="space-y-3">
        {decisionHistory.map((event, index) => (
          <div key={event.id} className="relative">
            {/* Timeline connector */}
            {index < decisionHistory.length - 1 && (
              <div className="absolute left-6 top-12 w-0.5 h-8 bg-gray-300" />
            )}

            {/* Event card */}
            <div className={`flex items-start space-x-4 p-4 rounded-lg border ${getEventColor(event.type)}`}>
              {/* Event icon */}
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-white border-2 border-current flex items-center justify-center">
                {getEventIcon(event.type)}
              </div>

              {/* Event content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-golden-gray-dark">
                    {getEventTitle(event.type)}
                  </h5>
                  <div className="flex items-center text-xs text-golden-gray">
                    <Calendar className="h-3 w-3 mr-1" />
                    {formatTimestamp(event.timestamp)}
                  </div>
                </div>

                <div className="flex items-center text-xs text-golden-gray mt-1">
                  <User className="h-3 w-3 mr-1" />
                  {event.actor}
                </div>

                {event.message && (
                  <p className="text-sm text-golden-gray-dark mt-2 bg-white p-2 rounded border">
                    {event.message}
                  </p>
                )}

                {/* Event details */}
                {event.details && (
                  <div className="mt-2 text-xs text-golden-gray">
                    {event.details.risk_level && (
                      <span className="inline-block mr-3">
                        Risk: {event.details.risk_level}
                      </span>
                    )}
                    {event.details.impacted_services !== undefined && (
                      <span className="inline-block mr-3">
                        Services: {event.details.impacted_services}
                      </span>
                    )}
                    {event.details.approvers !== undefined && (
                      <span className="inline-block">
                        Approvers: {event.details.approvers}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Current Status Summary */}
      <div className="bg-gray-50 rounded-lg p-4 border-t-4 border-golden-yellow">
        <div className="flex items-center justify-between">
          <div>
            <h5 className="text-sm font-semibold text-golden-gray-dark">Current Status</h5>
            <p className="text-xs text-golden-gray mt-1">
              Last updated: {formatTimestamp(changeRequest.updated_at || changeRequest.created_at)}
            </p>
          </div>
          <div className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
            changeRequest.status === 'Approved' ? 'bg-green-100 text-green-700' :
            changeRequest.status === 'Rejected' ? 'bg-red-100 text-red-700' :
            changeRequest.status === 'In Review' ? 'bg-orange-100 text-orange-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            {getEventIcon(changeRequest.status === 'Approved' ? 'approved' : 
                         changeRequest.status === 'Rejected' ? 'rejected' : 
                         changeRequest.status === 'In Review' ? 'assessed' : 'submitted')}
            <span className="ml-1">{changeRequest.status}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApprovalDecisionHistory;