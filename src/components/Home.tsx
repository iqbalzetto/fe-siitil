import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  GitBranch, 
  Package, 
  Users, 
  BarChart3,
  Plus,
  ArrowRight
} from 'lucide-react';

const Home: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="golden-card p-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-golden-gray-dark mb-4">
            Welcome to SIITIL
          </h1>
          <p className="text-lg text-golden-gray mb-2">
            IT Service Management Platform
          </p>
          <p className="text-golden-gray">
            Hello, {user?.full_name || user?.username || 'User'}! 
            {user?.role && ` You are logged in as ${user.role}.`}
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link
          to="/services"
          className="golden-card p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <ArrowRight className="h-5 w-5 text-golden-gray group-hover:text-golden-yellow transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-2">
            Service Catalog
          </h3>
          <p className="text-sm text-golden-gray">
            Browse and manage IT services
          </p>
        </Link>

        <Link
          to="/change-requests"
          className="golden-card p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <GitBranch className="h-6 w-6 text-green-600" />
            </div>
            <ArrowRight className="h-5 w-5 text-golden-gray group-hover:text-golden-yellow transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-2">
            Change Requests
          </h3>
          <p className="text-sm text-golden-gray">
            View and manage change requests
          </p>
        </Link>

        <Link
          to="/change-request/new"
          className="golden-card p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Plus className="h-6 w-6 text-purple-600" />
            </div>
            <ArrowRight className="h-5 w-5 text-golden-gray group-hover:text-golden-yellow transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-2">
            New Change Request
          </h3>
          <p className="text-sm text-golden-gray">
            Create a new change request
          </p>
        </Link>

        <Link
          to="/reports"
          className="golden-card p-6 hover:shadow-lg transition-shadow group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="bg-orange-100 p-3 rounded-lg">
              <BarChart3 className="h-6 w-6 text-orange-600" />
            </div>
            <ArrowRight className="h-5 w-5 text-golden-gray group-hover:text-golden-yellow transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-golden-gray-dark mb-2">
            Reports
          </h3>
          <p className="text-sm text-golden-gray">
            Generate and export reports
          </p>
        </Link>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="golden-card p-6">
        <h2 className="text-xl font-semibold text-golden-gray-dark mb-4">
          Recent Activity
        </h2>
        <div className="text-center py-8">
          <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <BarChart3 className="h-8 w-8 text-gray-400" />
          </div>
          <p className="text-golden-gray">
            Recent activity will be displayed here
          </p>
        </div>
      </div>
    </div>
  );
};

export default Home;