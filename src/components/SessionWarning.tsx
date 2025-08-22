import React, { useState, useEffect } from 'react';
import { SessionManager } from '../services/sessionManager';
import { useAuth } from '../context/AuthContext';

interface SessionWarningProps {
  className?: string;
}

export const SessionWarning: React.FC<SessionWarningProps> = ({ className = '' }) => {
  const { logout } = useAuth();
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isExtending, setIsExtending] = useState<boolean>(false);

  useEffect(() => {
    // Subscribe to session warnings
    const unsubscribeWarning = SessionManager.onSessionWarning((timeLeft) => {
      setTimeLeft(timeLeft);
      setIsVisible(true);
    });

    // Subscribe to session expiry
    const unsubscribeExpiry = SessionManager.onSessionExpiry(() => {
      setIsVisible(false);
      logout();
    });

    // Start monitoring
    SessionManager.startMonitoring();

    return () => {
      unsubscribeWarning();
      unsubscribeExpiry();
      SessionManager.stopMonitoring();
    };
  }, [logout]);

  const handleExtendSession = async (): Promise<void> => {
    setIsExtending(true);
    try {
      const success = await SessionManager.extendSession();
      if (success) {
        setIsVisible(false);
        setTimeLeft(0);
      } else {
        // If extension fails, logout immediately
        logout();
      }
    } catch (error) {
      console.error('Session extension failed:', error);
      logout();
    } finally {
      setIsExtending(false);
    }
  };

  const handleLogout = (): void => {
    setIsVisible(false);
    logout();
  };

  if (!isVisible || timeLeft <= 0) {
    return null;
  }

  return (
    <div className={`fixed top-4 right-4 z-50 ${className}`}>
      <div className="bg-amber-50 border border-amber-200 rounded-lg shadow-lg p-4 max-w-sm">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <svg
              className="h-5 w-5 text-amber-400"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <div className="ml-3 flex-1">
            <h3 className="text-sm font-medium text-amber-800">
              Session Expiring Soon
            </h3>
            <div className="mt-1 text-sm text-amber-700">
              <p>
                Your session will expire in{' '}
                <span className="font-semibold">
                  {SessionManager.formatTimeUntilExpiry(timeLeft)}
                </span>
              </p>
              <p className="mt-1">
                Would you like to extend your session?
              </p>
            </div>
            <div className="mt-3 flex space-x-2">
              <button
                type="button"
                onClick={handleExtendSession}
                disabled={isExtending}
                className="bg-amber-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExtending ? (
                  <div className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Extending...
                  </div>
                ) : (
                  'Extend Session'
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isExtending}
                className="bg-gray-200 text-gray-800 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Logout
              </button>
            </div>
          </div>
          <div className="ml-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsVisible(false)}
              className="bg-amber-50 rounded-md p-1.5 text-amber-500 hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-600 focus:ring-offset-2 focus:ring-offset-amber-50"
            >
              <span className="sr-only">Dismiss</span>
              <svg className="h-3 w-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
