import React from 'react';
import { ChangeRequest } from '../types';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Shield, 
  TrendingUp,
  Star
} from 'lucide-react';

interface AssessmentStatusIndicatorProps {
  changeRequest: ChangeRequest;
  showDetails?: boolean;
  className?: string;
}

const AssessmentStatusIndicator: React.FC<AssessmentStatusIndicatorProps> = ({
  changeRequest,
  showDetails = false,
  className = ''
}) => {
  const { 
    validateAssessment, 
    isAssessmentComplete, 
    getAssessmentQuality,
    getAssessmentRecommendations 
  } = useChangeRequests();

  const validation = validateAssessment(changeRequest);
  const isComplete = isAssessmentComplete(changeRequest);
  const qualityScore = getAssessmentQuality(changeRequest);
  const recommendations = getAssessmentRecommendations(changeRequest);

  const getStatusIcon = () => {
    if (isComplete) {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    } else if (validation.completionScore > 0) {
      return <Clock className="h-5 w-5 text-orange-600" />;
    } else {
      return <AlertTriangle className="h-5 w-5 text-red-600" />;
    }
  };

  const getStatusColor = () => {
    if (isComplete) {
      return 'bg-green-100 text-green-700 border-green-200';
    } else if (validation.completionScore > 0) {
      return 'bg-orange-100 text-orange-700 border-orange-200';
    } else {
      return 'bg-red-100 text-red-700 border-red-200';
    }
  };

  const getStatusText = () => {
    if (isComplete) {
      return 'Assessment Complete';
    } else if (validation.completionScore > 0) {
      return 'Assessment In Progress';
    } else {
      return 'Assessment Required';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getQualityStars = (score: number) => {
    const stars = Math.round(score / 20); // Convert to 1-5 stars
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-3 w-3 ${i < stars ? 'text-golden-yellow fill-current' : 'text-gray-300'}`} 
      />
    ));
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Main Status */}
      <div className={`inline-flex items-center px-3 py-2 rounded-lg border ${getStatusColor()}`}>
        {getStatusIcon()}
        <span className="ml-2 text-sm font-medium">{getStatusText()}</span>
        <span className="ml-2 text-xs">
          ({validation.completionScore}% complete)
        </span>
      </div>

      {/* Detailed Information */}
      {showDetails && (
        <div className="space-y-3">
          {/* Quality Score */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-golden-gray" />
              <span className="text-sm font-medium text-golden-gray-dark">Quality Score</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="flex space-x-1">
                {getQualityStars(qualityScore)}
              </div>
              <span className={`text-sm font-semibold ${getQualityColor(qualityScore)}`}>
                {qualityScore}%
              </span>
            </div>
          </div>

          {/* Progress Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-golden-gray">Assessment Progress</span>
              <span className="text-golden-gray-dark">{validation.completionScore}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-golden-yellow h-2 rounded-full transition-all duration-300"
                style={{ width: `${validation.completionScore}%` }}
              />
            </div>
          </div>

          {/* Assessment Components */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center space-x-2">
              <Shield className="h-3 w-3 text-golden-gray" />
              <span className={changeRequest.risk_description ? 'text-green-600' : 'text-red-600'}>
                Risk: {changeRequest.risk_description ? '✓' : '✗'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-3 w-3 text-golden-gray" />
              <span className={changeRequest.impact_description ? 'text-green-600' : 'text-red-600'}>
                Impact: {changeRequest.impact_description ? '✓' : '✗'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-3 w-3 text-golden-gray" />
              <span className={changeRequest.risk_level ? 'text-green-600' : 'text-red-600'}>
                Level: {changeRequest.risk_level || '✗'}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-3 w-3 text-golden-gray" />
              <span className={changeRequest.approvers.length > 0 ? 'text-green-600' : 'text-red-600'}>
                Approvers: {changeRequest.approvers.length > 0 ? '✓' : '✗'}
              </span>
            </div>
          </div>

          {/* Validation Errors */}
          {Object.keys(validation.errors).length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <h4 className="text-sm font-medium text-red-800 mb-2">Required Actions:</h4>
              <ul className="space-y-1">
                {Object.values(validation.errors).map((error, index) => (
                  <li key={index} className="text-xs text-red-700 flex items-start">
                    <span className="text-red-500 mr-1">•</span>
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Recommendations:</h4>
              <ul className="space-y-1">
                {recommendations.map((recommendation, index) => (
                  <li key={index} className="text-xs text-blue-700 flex items-start">
                    <span className="text-blue-500 mr-1">•</span>
                    {recommendation}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Warnings */}
          {Object.keys(validation.warnings).length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <h4 className="text-sm font-medium text-yellow-800 mb-2">Suggestions:</h4>
              <ul className="space-y-1">
                {Object.values(validation.warnings).map((warning, index) => (
                  <li key={index} className="text-xs text-yellow-700 flex items-start">
                    <span className="text-yellow-500 mr-1">•</span>
                    {warning}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AssessmentStatusIndicator;