import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { EditSessionManager } from '../services/editSessionManager';
import { useAuth } from '../context/AuthContext';
import { AlertTriangle, Save, X, Clock } from 'lucide-react';

interface UnsavedChangesWarningProps {
  hasUnsavedChanges: boolean;
  onSave?: () => Promise<void>;
  onDiscard?: () => void;
  changeRequestId?: number;
  className?: string;
}

const UnsavedChangesWarning: React.FC<UnsavedChangesWarningProps> = ({
  hasUnsavedChanges,
  onSave,
  onDiscard,
  changeRequestId,
  className = ''
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [sessionAge, setSessionAge] = useState(0);

  // Update session age periodically
  useEffect(() => {
    if (hasUnsavedChanges && changeRequestId && user) {
      const updateAge = () => {
        const age = EditSessionManager.getSessionAge(changeRequestId, user.id.toString());
        setSessionAge(age);
      };

      updateAge();
      const interval = setInterval(updateAge, 60000); // Update every minute

      return () => clearInterval(interval);
    }
  }, [hasUnsavedChanges, changeRequestId, user]);

  // Show warning when there are unsaved changes
  useEffect(() => {
    setShowWarning(hasUnsavedChanges);
  }, [hasUnsavedChanges]);

  // Handle browser navigation/refresh
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    const handlePopState = (e: PopStateEvent) => {
      if (hasUnsavedChanges) {
        const confirmLeave = window.confirm(
          'You have unsaved changes. Are you sure you want to leave this page?'
        );
        if (!confirmLeave) {
          e.preventDefault();
          window.history.pushState(null, '', location.pathname);
        } else if (changeRequestId && user) {
          EditSessionManager.clearEditSession(changeRequestId, user.id.toString());
        }
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [hasUnsavedChanges, changeRequestId, user, location.pathname]);

  const handleSave = async () => {
    if (onSave) {
      setIsSaving(true);
      try {
        await onSave();
        setShowWarning(false);
        if (changeRequestId && user) {
          EditSessionManager.markAsSaved(changeRequestId, user.id.toString());
        }
      } catch (error) {
        console.error('Failed to save changes:', error);
      } finally {
        setIsSaving(false);
      }
    }
  };

  const handleDiscard = () => {
    if (onDiscard) {
      onDiscard();
    }
    setShowWarning(false);
    if (changeRequestId && user) {
      EditSessionManager.clearEditSession(changeRequestId, user.id.toString());
    }
  };

  const formatSessionAge = (minutes: number): string => {
    if (minutes < 1) return 'just now';
    if (minutes === 1) return '1 minute ago';
    if (minutes < 60) return `${minutes} minutes ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  if (!showWarning) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      <div className="bg-orange-100 border border-orange-300 rounded-lg shadow-lg p-4 max-w-sm">
        <div className="flex items-start space-x-3">
          <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-orange-800">
              Unsaved Changes
            </h4>
            <p className="text-sm text-orange-700 mt-1">
              You have unsaved changes that will be lost if you leave this page.
            </p>
            {sessionAge > 0 && (
              <div className="flex items-center text-xs text-orange-600 mt-2">
                <Clock className="h-3 w-3 mr-1" />
                Last saved: {formatSessionAge(sessionAge)}
              </div>
            )}
            
            <div className="flex space-x-2 mt-3">
              <button
                onClick={handleSave}
                disabled={isSaving || !onSave}
                className="inline-flex items-center px-3 py-1 text-xs font-medium bg-orange-600 text-white rounded hover:bg-orange-700 disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin h-3 w-3 border border-white border-t-transparent rounded-full mr-1" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-3 w-3 mr-1" />
                    Save
                  </>
                )}
              </button>
              
              <button
                onClick={handleDiscard}
                disabled={isSaving}
                className="inline-flex items-center px-3 py-1 text-xs font-medium bg-gray-300 text-gray-700 rounded hover:bg-gray-400 disabled:opacity-50"
              >
                <X className="h-3 w-3 mr-1" />
                Discard
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnsavedChangesWarning;