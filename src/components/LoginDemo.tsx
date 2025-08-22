import React, { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import { AuthService } from '../services/authService';
import { LoginRequest, AuthUser, AuthError } from '../types';

const LoginDemo: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    // Initialize auth service and check if user is already authenticated
    AuthService.initialize();
    
    if (AuthService.isAuthenticated()) {
      setIsAuthenticated(true);
      setUser(AuthService.getStoredUser());
    }
  }, []);

  const handleLogin = async (credentials: LoginRequest) => {
    setLoading(true);
    setError(null);

    try {
      const response = await AuthService.login(credentials);
      setUser(response.user);
      setIsAuthenticated(true);
      console.log('Login successful:', response);
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AuthService.logout();
      setIsAuthenticated(false);
      setUser(null);
      setError(null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center mb-6">Welcome to SIITIL!</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <p className="text-gray-900">{user.full_name}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <p className="text-gray-900">{user.username}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <p className="text-gray-900">{user.email}</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                user.role === 'Administrator' 
                  ? 'bg-red-100 text-red-800'
                  : user.role === 'Management'
                  ? 'bg-purple-100 text-purple-800'
                  : user.role === 'Product Manager'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-green-100 text-green-800'
              }`}>
                {user.role}
              </span>
            </div>
            
            {user.position && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Position
                </label>
                <p className="text-gray-900">{user.position}</p>
              </div>
            )}
          </div>
          
          <button
            onClick={handleLogout}
            className="w-full mt-6 bg-golden-yellow hover:bg-golden-yellow-dark text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <LoginPage 
      onLogin={handleLogin}
      loading={loading}
      error={error}
    />
  );
};

export default LoginDemo;
