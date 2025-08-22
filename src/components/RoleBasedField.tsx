import React from 'react';
import { ChangeRequest } from '../types';
import { useChangeRequests } from '../context/ChangeRequestContext';
import { Lock, Info } from 'lucide-react';

interface RoleBasedFieldProps {
  changeRequest: ChangeRequest;
  fieldType: 'basic' | 'assessment' | 'approval';
  children: React.ReactNode;
  className?: string;
  showPermissionInfo?: boolean;
}

const RoleBasedField: React.FC<RoleBasedFieldProps> = ({
  changeRequest,
  fieldType,
  children,
  className = '',
  showPermissionInfo = false
}) => {
  const { getFieldPermissions } = useChangeRequests();
  
  const permissions = getFieldPermissions(changeRequest);
  const fieldPermission = permissions[`${fieldType}Fields`];

  const getFieldTypeLabel = (type: string) => {
    switch (type) {
      case 'basic':
        return 'Basic Information';
      case 'assessment':
        return 'Assessment';
      case 'approval':
        return 'Approval';
      default:
        return 'Field';
    }
  };

  const getFieldTypeDescription = (type: string) => {
    switch (type) {
      case 'basic':
        return 'Title, description, justification, and requestor information';
      case 'assessment':
        return 'Risk assessment, impact analysis, and impacted services';
      case 'approval':
        return 'Management decision and approval messages';
      default:
        return 'Field information';
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Permission Info Banner */}
      {showPermissionInfo && !fieldPermission.editable && fieldPermission.reason && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-start space-x-2">
            <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-800">
                {getFieldTypeLabel(fieldType)} - Read Only
              </p>
              <p className="text-xs text-blue-700 mt-1">
                {fieldPermission.reason}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Field Content */}
      <div className={`${!fieldPermission.editable ? 'opacity-75' : ''}`}>
        {children}
      </div>

      {/* Read-only Overlay */}
      {!fieldPermission.editable && (
        <div className="absolute top-0 right-0 p-2">
          <div className="flex items-center space-x-1 bg-gray-100 rounded-full px-2 py-1">
            <Lock className="h-3 w-3 text-gray-500" />
            <span className="text-xs text-gray-600">Read Only</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleBasedField;