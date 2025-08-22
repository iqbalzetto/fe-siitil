import React, { useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ServiceProvider } from './context/ServiceContext';
import { ChangeRequestProvider } from './context/ChangeRequestContext';
import { EditSessionManager } from './services/editSessionManager';
import { ToastProvider } from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import Home from './components/Home';
import ServiceCatalogList from './components/ServiceCatalogList';
import ServiceDetails from './components/ServiceDetails';
import ServiceForm from './components/ServiceForm';
import MasterDataManagement from './components/MasterDataManagement';
import ProductManagement from './components/ProductManagement';
import ChangeRequestList from './components/ChangeRequestList';
import ChangeRequestDetails from './components/ChangeRequestDetails';
import ChangeRequestForm from './components/ChangeRequestForm';
import LoginPage from './components/LoginPage';
import { SessionWarning } from './components/SessionWarning';
import LoadingSpinner from './components/LoadingSpinner';
import ProtectedRoute from './components/ProtectedRoute';
import AuthorizationDemo from './components/AuthorizationDemo';
import UserManagement from './components/UserManagement';

// Basic Protected Route (no role checking)
const BasicProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isInitialized, setIntendedRoute, intendedRoute } = useAuth();
  const location = useLocation();

  // Set intended route in useEffect to avoid infinite loops
  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      const currentRoute = location.pathname + location.search;
      // Only set if it's different from current intended route
      if (intendedRoute !== currentRoute) {
        setIntendedRoute(currentRoute);
      }
    }
  }, [isInitialized, isAuthenticated, location.pathname, location.search, intendedRoute, setIntendedRoute]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Initializing authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Change Request Provider Wrapper (connects AuthContext to ChangeRequestProvider)
const ChangeRequestProviderWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  const currentUser = useMemo(() => {
    return user ? {
      id: user.id.toString(),
      role: user.role
    } : undefined;
  }, [user?.id, user?.role]);
  
  return (
    <ChangeRequestProvider currentUser={currentUser}>
      {children}
    </ChangeRequestProvider>
  );
};

// App Routes Component (needs to be inside AuthProvider)
const AppRoutes: React.FC = () => {
  const { isAuthenticated, isLoading, isInitialized, login, error, intendedRoute, setIntendedRoute } = useAuth();
  const location = useLocation();

  // Clear intended route after successful authentication and navigation
  useEffect(() => {
    if (isAuthenticated && intendedRoute && location.pathname === intendedRoute) {
      // Clear the intended route after we've successfully navigated to it
      setIntendedRoute(null);
    }
  }, [isAuthenticated, intendedRoute, location.pathname, setIntendedRoute]);

  // Show loading until auth is initialized
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show loading while processing authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600">Authenticating...</p>
        </div>
      </div>
    );
  }

  // Show loading until auth is initialized - with a very visible loading screen
  if (!isInitialized) {
    console.log('AppRoutes - Auth not initialized, showing loading');
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: 'red', 
        color: 'white', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        fontSize: '24px',
        flexDirection: 'column'
      }}>
        <h1>AUTH INITIALIZING...</h1>
        <p>isInitialized: {isInitialized ? 'true' : 'false'}</p>
        <p>isLoading: {isLoading ? 'true' : 'false'}</p>
        <p>Current Path: {location.pathname}</p>
        <p>Add ?debug=true to URL for emergency debug mode</p>
      </div>
    );
  }

  if (isLoading) {
    console.log('AppRoutes - Auth loading, showing loading');
    return (
      <div style={{ 
        minHeight: '100vh', 
        backgroundColor: 'orange', 
        color: 'white', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        fontSize: '24px'
      }}>
        <h1>AUTH LOADING...</h1>
      </div>
    );
  }

  return (
    <>
      {/* Session Warning - only show when authenticated */}
      {isAuthenticated && <SessionWarning />}
      
      <Routes>
        {/* Test Route - to verify routing works */}
        <Route 
          path="/test" 
          element={
            <div style={{ 
              background: 'yellow', 
              color: 'black', 
              padding: '20px', 
              fontSize: '24px',
              minHeight: '100vh'
            }}>
              <h1>TEST ROUTE WORKS!</h1>
              <p>If you see this, routing is working</p>
              <a href="/login">Go to Login</a> | <a href="/change-requests">Go to Change Requests</a>
            </div>
          } 
        />
        
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={
            isAuthenticated ? (
              <Navigate to={intendedRoute || "/"} replace />
            ) : (
              <LoginPage 
                onLogin={async (credentials) => {
                  await login(credentials);
                  // Don't clear intended route here - let navigation happen first
                }} 
                loading={isLoading} 
                error={error} 
              />
            )
          } 
        />
        
        {/* Protected Routes */}
        <Route path="/*" element={
          <BasicProtectedRoute>
            <Layout>
              <Routes>
                {/* Public authenticated routes */}
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<ServiceCatalogList />} />
                <Route path="/service/:id" element={<ServiceDetails />} />
                <Route path="/change-requests" element={<ChangeRequestList />} />
                <Route path="/change-request/:id" element={<ChangeRequestDetails />} />
                
                {/* Routes requiring specific permissions */}
                <Route 
                  path="/add-service" 
                  element={
                    <ProtectedRoute requiredPermissions={['canManageServices']}>
                      <ServiceForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/edit-service/:id" 
                  element={
                    <ProtectedRoute requiredPermissions={['canManageServices']}>
                      <ServiceForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/change-request/new" 
                  element={
                    <ProtectedRoute requiredPermissions={['canCreateChangeRequests']}>
                      <ChangeRequestForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/change-request/new/:productId" 
                  element={
                    <ProtectedRoute requiredPermissions={['canCreateChangeRequests']}>
                      <ChangeRequestForm />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/change-request/edit/:id" 
                  element={
                    <ProtectedRoute requiredPermissions={['canApproveChangeRequests']}>
                      <ChangeRequestForm />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Admin and Management routes */}
                <Route 
                  path="/products" 
                  element={
                    <ProtectedRoute requiredRoles={['Administrator', 'Management', 'Product Manager']}>
                      <ProductManagement />
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/master-data" 
                  element={
                    <ProtectedRoute requiredRoles={['Administrator', 'Management', 'Product Manager']}>
                      <MasterDataManagement />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Admin-only routes */}
                <Route 
                  path="/admin" 
                  element={
                    <ProtectedRoute requiredRoles={['Administrator']}>
                      <div className="p-6">
                        <h1 className="text-2xl font-bold text-golden-gray-dark mb-4">Admin Panel</h1>
                        <p className="text-golden-gray">Admin panel functionality will be implemented here.</p>
                      </div>
                    </ProtectedRoute>
                  } 
                />
                <Route 
                  path="/users" 
                  element={
                    <ProtectedRoute requiredRoles={['Administrator']}>
                      <UserManagement />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Reports route for users with export permissions */}
                <Route 
                  path="/reports" 
                  element={
                    <ProtectedRoute requiredPermissions={['canExportData']}>
                      <div className="p-6">
                        <h1 className="text-2xl font-bold text-golden-gray-dark mb-4">Reports</h1>
                        <p className="text-golden-gray">Reports and data export functionality will be implemented here.</p>
                      </div>
                    </ProtectedRoute>
                  } 
                />
                
                {/* Authorization Demo Route (for testing) */}
                <Route 
                  path="/auth-demo" 
                  element={<AuthorizationDemo />} 
                />
              </Routes>
            </Layout>
          </BasicProtectedRoute>
        } />
      </Routes>
    </>
  );
};

function App() {
  // Initialize edit session manager
  useEffect(() => {
    EditSessionManager.initialize();
  }, []);

  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <ServiceProvider>
            <ChangeRequestProviderWrapper>
              <Router>
                <AppRoutes />
              </Router>
            </ChangeRequestProviderWrapper>
          </ServiceProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;