import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings, Home, GitBranch, Menu, X, ChevronDown, Bell, LogOut, User, Users, Shield, BarChart3, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigationPermissions } from '../hooks/usePermissions';
import { getNavigationRoutes } from '../config/routes';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navigationPermissions = useNavigationPermissions();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [sidebarUserMenuOpen, setSidebarUserMenuOpen] = useState(false);
  const [mobileUserMenuOpen, setMobileUserMenuOpen] = useState(false);
  const [selectedOrganization, setSelectedOrganization] = useState('infinite-itil');
  const notificationRef = useRef<HTMLDivElement>(null);
  const sidebarUserMenuRef = useRef<HTMLDivElement>(null);
  const mobileUserMenuRef = useRef<HTMLDivElement>(null);

  // Close notifications when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (sidebarUserMenuRef.current && !sidebarUserMenuRef.current.contains(event.target as Node)) {
        setSidebarUserMenuOpen(false);
      }
      if (mobileUserMenuRef.current && !mobileUserMenuRef.current.contains(event.target as Node)) {
        setMobileUserMenuOpen(false);
      }
    };

    if (notificationsOpen || sidebarUserMenuOpen || mobileUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [notificationsOpen, sidebarUserMenuOpen, mobileUserMenuOpen]);

  const handleLogout = async () => {
    try {
      setSidebarUserMenuOpen(false); // Close the menu first
      setMobileUserMenuOpen(false); // Close mobile menu too
      await logout();
      // No need to redirect as the auth system will handle that
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const organizations = [
    { id: 'infinite-itil', name: 'INFINITE - Sistem Informasi ITIL', code: 'INFINITE' },
    { id: 'tech-solutions', name: 'Tech Solutions Inc', code: 'TSI' },
    { id: 'digital-corp', name: 'Digital Corporation', code: 'DC' },
    { id: 'innovate-systems', name: 'Innovate Systems', code: 'IS' }
  ];

  const currentOrganization = organizations.find(org => org.id === selectedOrganization) || organizations[0];

  const notifications = [
    {
      id: '1',
      title: 'Change Request Approved',
      message: 'CR-2024-001 has been approved by management',
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      read: false,
      type: 'approval'
    },
    {
      id: '2',
      title: 'New Service Request',
      message: 'A new service request requires your attention',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      read: false,
      type: 'request'
    },
    {
      id: '3',
      title: 'System Maintenance',
      message: 'Scheduled maintenance tonight from 2-4 AM',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
      read: true,
      type: 'maintenance'
    }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'approval':
        return '✅';
      case 'request':
        return '📋';
      case 'maintenance':
        return '🔧';
      default:
        return '📢';
    }
  };

  // Get icon component by name
  const getIconComponent = (iconName?: string) => {
    const icons: Record<string, any> = {
      Home,
      GitBranch,
      Package,
      Settings,
      Users,
      Shield,
      BarChart3,
    };
    return icons[iconName || 'Home'] || Home;
  };

  // Build navigation based on user permissions using route configuration
  const navigationRoutes = getNavigationRoutes(user?.role, navigationPermissions);
  const navigation = navigationRoutes.map(route => ({
    name: route.name,
    href: route.path,
    icon: getIconComponent(route.icon),
    description: route.description,
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Sidebar Header */}
        <div className="golden-gradient p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-10 h-10 bg-black/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg">
                  <div className="w-6 h-6 bg-gradient-to-br from-golden-yellow to-yellow-400 rounded-md flex items-center justify-center">
                    <span className="text-xs font-black text-black">∞</span>
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-golden-yellow to-yellow-400 rounded-full animate-pulse"></div>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl font-black text-black tracking-tight">INFINITE</h1>
                  <span className="px-2 py-0.5 bg-black/20 backdrop-blur-sm rounded-full text-xs font-semibold text-black/90">PLATFORM</span>
                </div>
                <p className="text-yellow-900 text-sm font-medium mt-0.5">SIITIL • ITIL 4 Service Catalog</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden p-2 text-black hover:bg-black hover:bg-opacity-20 rounded-xl transition-all duration-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* User Profile Section */}
        <div className="px-4 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            {/* User Profile */}
            <div className="flex-1 relative" ref={sidebarUserMenuRef}>
              <button
                onClick={() => setSidebarUserMenuOpen(!sidebarUserMenuOpen)}
                className="w-full p-3 text-black hover:bg-yellow-50 rounded-lg transition-all duration-200 flex items-center space-x-3 group"
              >
                <div className="w-8 h-8 bg-golden-yellow rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-black" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold text-golden-gray-dark">{user?.username || 'User'}</p>
                  <p className="text-xs text-golden-gray">{user?.role || 'Role'}</p>
                </div>
                <ChevronDown className={`h-4 w-4 text-golden-gray transition-transform duration-200 ${sidebarUserMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {/* User Dropdown */}
              {sidebarUserMenuOpen && (
                <div className="mt-2 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center space-x-3"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>

            {/* Notification Bell */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-3 text-golden-gray hover:text-golden-yellow hover:bg-yellow-50 rounded-lg transition-all duration-200 relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              
              {/* Notifications Dropdown */}
              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="text-sm font-semibold text-golden-gray-dark">Notifications</h3>
                    {unreadCount > 0 && (
                      <p className="text-xs text-golden-gray">{unreadCount} unread</p>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-4 border-b border-gray-50 hover:bg-yellow-50 transition-colors ${
                            !notification.read ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <span className="text-lg">{getNotificationIcon(notification.type)}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-golden-gray-dark truncate">
                                {notification.title}
                              </p>
                              <p className="text-xs text-golden-gray mt-1 line-clamp-2">
                                {notification.message}
                              </p>
                              <p className="text-xs text-golden-gray mt-2">
                                {getTimeAgo(notification.timestamp)}
                              </p>
                            </div>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center">
                        <Bell className="h-8 w-8 text-golden-gray mx-auto mb-2" />
                        <p className="text-sm text-golden-gray">No notifications</p>
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-gray-100">
                    <button className="w-full text-xs text-golden-yellow hover:text-golden-yellow-dark font-medium">
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Organization Selector */}
        <div className="px-4 py-4 border-b border-gray-200">
          <label className="block text-xs font-semibold text-golden-gray-dark uppercase tracking-wider mb-2">
            Organization
          </label>
          <div className="relative">
            <select
              value={selectedOrganization}
              onChange={(e) => setSelectedOrganization(e.target.value)}
              className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-golden-gray-dark focus:outline-none focus:ring-2 focus:ring-golden-yellow focus:border-transparent appearance-none"
            >
              {organizations.map(org => (
                <option key={org.id} value={org.id}>
                  {org.name} ({org.code})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-2.5 h-4 w-4 text-golden-gray pointer-events-none" />
          </div>
          <div className="mt-2 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-golden-yellow rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-black">{currentOrganization.code}</span>
              </div>
              <div>
                <p className="text-xs font-semibold text-golden-gray-dark">{currentOrganization.name}</p>
                <p className="text-xs text-golden-gray">Active Organization</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-4">
          <div className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-golden-yellow text-black shadow-md'
                      : 'text-golden-gray hover:text-golden-yellow hover:bg-yellow-50'
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="golden-gradient shadow-lg lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 text-black hover:bg-black hover:bg-opacity-20 rounded-lg transition-all duration-200"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-black/20 backdrop-blur-sm rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-sm font-black text-black">∞</span>
              </div>
              <div>
                <h1 className="text-lg font-bold text-black">INFINITE</h1>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="p-2 text-black hover:bg-black hover:bg-opacity-20 rounded-lg transition-all duration-200 relative"
                >
                  <Bell className="h-6 w-6" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </div>
              
              {/* Mobile User Menu */}
              <div className="relative" ref={mobileUserMenuRef}>
                <button
                  onClick={() => setMobileUserMenuOpen(!mobileUserMenuOpen)}
                  className="p-2 text-black hover:bg-black hover:bg-opacity-20 rounded-lg transition-all duration-200"
                >
                  <User className="h-6 w-6" />
                </button>
                
                {/* Mobile User Dropdown */}
                {mobileUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
                    <div className="p-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-golden-gray-dark">{user?.username}</p>
                      <p className="text-xs text-golden-gray">{user?.role}</p>
                    </div>
                    <div className="py-2">
                      <button
                        onClick={handleLogout}
                        className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center space-x-2"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Decorative header strip */}
        <div className="h-1 bg-gradient-to-r from-golden-yellow via-golden-yellow-light to-golden-yellow"></div>
        
        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
