import React, { useState } from 'react';
import { Eye, EyeOff, User, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { LoginRequest, AuthError } from '../types';

interface LoginPageProps {
  onLogin: (credentials: LoginRequest) => Promise<void>;
  loading?: boolean;
  error?: AuthError | null;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, loading = false, error }) => {
  const [formData, setFormData] = useState<LoginRequest>({
    username: '',
    password: '',
    remember_me: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
    password?: string;
  }>({});

  const validateForm = (): boolean => {
    const errors: { username?: string; password?: string } = {};

    if (!formData.username.trim()) {
      errors.username = 'Username or email is required';
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      await onLogin(formData);
    } catch (err) {
      // Error handling is managed by parent component
      console.error('Login failed:', err);
    }
  };

  const handleInputChange = (field: keyof LoginRequest, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear validation error when user starts typing
    if (validationErrors[field as keyof typeof validationErrors]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-golden-yellow-light via-golden-yellow to-golden-yellow-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* INFINITE Logo and Branding */}
        <div className="text-center mb-8">
          <div className="relative mx-auto w-24 h-24 bg-white/30 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-2xl mb-6 border border-white/20">
            <div className="w-16 h-16 bg-gradient-to-br from-white to-gray-100 rounded-xl flex items-center justify-center shadow-inner">
              <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-golden-yellow-dark to-amber-600">∞</span>
            </div>
            <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-gradient-to-r from-golden-yellow to-yellow-400 rounded-full animate-pulse shadow-lg"></div>
          </div>
          <div className="mb-4">
            <div className="flex items-center justify-center space-x-3 mb-3">
              <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-lg">INFINITE</h1>
              <span className="px-3 py-1.5 bg-white/30 backdrop-blur-sm rounded-full text-sm font-bold text-gray-800 shadow-lg">PLATFORM</span>
            </div>
            <p className="text-white text-lg font-bold mb-2 drop-shadow-md">SIITIL • ITIL 4 Service Catalog</p>
          </div>
          <p className="text-white/90 text-base font-medium drop-shadow-sm bg-black/10 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">Integrated Service Management Platform</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-golden-gray-dark text-center">Welcome Back</h2>
            <p className="text-golden-gray text-center mt-2">Sign in to INFINITE Platform</p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-red-800 font-medium">{error.error}</p>
                {error.message && (
                  <p className="text-red-600 text-sm mt-1">{error.message}</p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username/Email Field */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-golden-gray-dark mb-2">
                Username or Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-golden-gray" />
                </div>
                <input
                  id="username"
                  type="text"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-golden-yellow focus:border-golden-yellow transition-colors ${
                    validationErrors.username 
                      ? 'border-red-300 bg-red-50' 
                      : 'border-gray-300 bg-white'
                  }`}
                  placeholder="Enter your username or email"
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
              {validationErrors.username && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.username}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-golden-gray-dark mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-golden-gray" />
                </div>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-golden-yellow focus:border-golden-yellow transition-colors ${
                    validationErrors.password 
                      ? 'border-red-300 bg-red-50' 
                      : 'border-gray-300 bg-white'
                  }`}
                  placeholder="Enter your password"
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  disabled={loading}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-golden-gray hover:text-golden-gray-dark transition-colors" />
                  ) : (
                    <Eye className="h-5 w-5 text-golden-gray hover:text-golden-gray-dark transition-colors" />
                  )}
                </button>
              </div>
              {validationErrors.password && (
                <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center">
              <input
                id="remember_me"
                type="checkbox"
                checked={formData.remember_me}
                onChange={(e) => handleInputChange('remember_me', e.target.checked)}
                className="h-4 w-4 text-golden-yellow focus:ring-golden-yellow border-gray-300 rounded"
                disabled={loading}
              />
              <label htmlFor="remember_me" className="ml-2 block text-sm text-golden-gray-dark">
                Remember me
              </label>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-white bg-golden-yellow hover:bg-golden-yellow-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-golden-yellow disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Additional Links */}
          <div className="mt-6 text-center">
            <a 
              href="#" 
              className="text-sm text-golden-yellow hover:text-golden-yellow-dark transition-colors"
              onClick={(e) => e.preventDefault()}
            >
              Forgot your password?
            </a>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t border-gray-200 text-center">
            <p className="text-xs text-golden-gray">
              © 2025 INFINITE Platform. All rights reserved.
            </p>
            <p className="text-xs text-golden-gray mt-1">
              SIITIL • Integrated Service Management Solution
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
