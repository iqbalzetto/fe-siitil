import React, { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';

const AuthDebugger: React.FC = () => {
  const { 
    isAuthenticated, 
    isLoading, 
    isInitialized, 
    user, 
    intendedRoute,
    error 
  } = useAuth();
  const location = useLocation();

  useEffect(() => {
    console.log('=== AUTH DEBUGGER ===');
    console.log('Current pathname:', location.pathname);
    console.log('isAuthenticated:', isAuthenticated);
    console.log('isLoading:', isLoading);
    console.log('isInitialized:', isInitialized);
    console.log('user:', user);
    console.log('intendedRoute:', intendedRoute);
    console.log('error:', error);
    console.log('localStorage tokens exist:', !!localStorage.getItem('siitil_access_token'));
    console.log('===================');
  }, [isAuthenticated, isLoading, isInitialized, user, intendedRoute, error, location.pathname]);

  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      right: 0, 
      background: 'black', 
      color: 'white', 
      padding: '10px',
      fontSize: '12px',
      fontFamily: 'monospace',
      zIndex: 9999,
      maxWidth: '300px'
    }}>
      <h4>Auth Debug</h4>
      <div>Path: {location.pathname}</div>
      <div>Auth: {isAuthenticated ? 'YES' : 'NO'}</div>
      <div>Loading: {isLoading ? 'YES' : 'NO'}</div>
      <div>Initialized: {isInitialized ? 'YES' : 'NO'}</div>
      <div>User: {user ? user.username : 'None'}</div>
      <div>Intended: {intendedRoute || 'None'}</div>
      <div>Token: {localStorage.getItem('siitil_access_token') ? 'YES' : 'NO'}</div>
      {error && <div style={{ color: 'red' }}>Error: {error.error}</div>}
    </div>
  );
};

export default AuthDebugger;
