import React from 'react';
import { ChangeRequest } from '../types';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  XCircle, 
  FileText, 
  Shield, 
  ThumbsUp,
  ArrowRight
} from 'lucide-react';

interface WorkflowStatusProps {
  changeRequest: ChangeRequest;
  showActions?: boolean;
  className?: string;
}

const WorkflowStatus: React.FC<WorkflowStatusProps> = ({ 
  changeRequest, 
  showActions = false,
  className = '' 
}) => {
  const { 
    getWorkflowSteps, 
    getWorkflowProgress, 
    getRequiredActions,
    canMoveToNextPhase 
  } = useChangeRequests();

  const steps = getWorkflowSteps(changeRequest);
  const progress = getWorkflowProgress(changeRequest);
  const requiredActions = getRequiredActions(changeRequest);
  const nextPhaseInfo = canMoveToNextPhase(changeRequest);

  const getStepIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'current':
        return <Clock className="h-5 w-5 text-orange-600" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-600 bg-green-50';
      case 'current':
        return 'border-orange-600 bg-orange-50';
      case 'rejected':
        return 'border-red-600 bg-red-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case 'creation':
        return <FileText className="h-4 w-4" />;
      case 'assessment':
        return <Shield className="h-4 w-4" />;
      case 'approval':
        return <ThumbsUp className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Progress Bar */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-golden-gray-dark">Workflow Progress</span>
          <span className="text-sm text-golden-gray">{progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              changeRequest.status === 'Rejected' ? 'bg-red-500' : 'bg-golden-yellow'
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Workflow Steps */}
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step.phase} className="flex items-start space-x-4">
            {/* Step Icon */}
            <div className={`flex-shrink-0 w-10 h-10 rounded-full border-2 flex items-center justify-center ${getStepColor(step.status)}`}>
              {getStepIcon(step.status)}
            </div>

            {/* Step Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                {getPhaseIcon(step.phase)}
                <h4 className="text-sm font-semibold text-golden-gray-dark">
                  {step.title}
                </h4>
                {step.status === 'current' && (
                  <span className="inline-flex px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 rounded-full">
                    Current
                  </span>
                )}
              </div>
              <p className="text-sm text-golden-gray mt-1">{step.description}</p>
              
              {/* Show required actions for current step */}
              {step.status === 'current' && requiredActions.length > 0 && showActions && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium text-golden-gray-dark">Required Actions:</p>
                  {requiredActions.map((action, actionIndex) => (
                    <div key={actionIndex} className="flex items-center space-x-2">
                      {action.completed ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-orange-600" />
                      )}
                      <span className={`text-xs ${action.completed ? 'text-green-700' : 'text-orange-700'}`}>
                        {action.action}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <div className="absolute left-5 mt-10 w-0.5 h-8 bg-gray-300" />
            )}
          </div>
        ))}
      </div>

      {/* Next Phase Information */}
      {nextPhaseInfo.canMove && nextPhaseInfo.nextPhase && showActions && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <ArrowRight className="h-4 w-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-800">Ready for Next Phase</span>
          </div>
          <p className="text-sm text-blue-700">
            This change request is ready to move to: <strong>{nextPhaseInfo.nextPhase.title}</strong>
          </p>
          <p className="text-xs text-blue-600 mt-1">
            {nextPhaseInfo.nextPhase.description}
          </p>
        </div>
      )}

      {/* Blocked Information */}
      {!nextPhaseInfo.canMove && nextPhaseInfo.reason && showActions && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <AlertCircle className="h-4 w-4 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-800">Action Required</span>
          </div>
          <p className="text-sm text-yellow-700">{nextPhaseInfo.reason}</p>
        </div>
      )}

      {/* Workflow Phase Legend */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h5 className="text-sm font-medium text-golden-gray-dark mb-3">Three-Phase Workflow</h5>
        <div className="space-y-2 text-xs text-golden-gray">
          <div className="flex items-center space-x-2">
            <FileText className="h-3 w-3" />
            <span><strong>Phase 1:</strong> Requestor creates and submits basic information</span>
          </div>
          <div className="flex items-center space-x-2">
            <Shield className="h-3 w-3" />
            <span><strong>Phase 2:</strong> Product Manager adds risk and impact assessment</span>
          </div>
          <div className="flex items-center space-x-2">
            <ThumbsUp className="h-3 w-3" />
            <span><strong>Phase 3:</strong> Management reviews and makes final decision</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowStatus;