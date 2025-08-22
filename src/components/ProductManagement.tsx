import React, { useState } from 'react';
import { useServices } from '../context/ServiceContext';
import { Package, Plus, Edit, Trash2, Search, Filter } from 'lucide-react';

const ProductManagement: React.FC = () => {
  const { masterData } = useServices();
  const [searchTerm, setSearchTerm] = useState('');

  // Filter products based on search term
  const filteredProducts = masterData.products.filter(product =>
    product.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-golden-yellow p-3 rounded-xl">
              <Package className="h-6 w-6 text-black" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-golden-gray-dark">Product Management</h2>
              <p className="text-golden-gray">Manage products and their configurations</p>
            </div>
          </div>
          <button 
            onClick={() => {/* TODO: Implement add product modal */}}
            className="golden-button-primary inline-flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="golden-card p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-golden-gray" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-yellow-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-golden-yellow focus:border-transparent"
            />
          </div>
          <button className="golden-button-secondary inline-flex items-center">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
        </div>
      </div>

      {/* Products Grid */}
      <div className="golden-card p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-golden-gray-dark">
            Products ({filteredProducts.length})
          </h3>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProducts.map((product, index) => (
              <div key={index} className="bg-white p-6 rounded-lg border border-yellow-200 hover:border-golden-yellow hover:shadow-md transition-all duration-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <Package className="h-5 w-5 text-golden-yellow" />
                      <span className="text-sm font-semibold text-golden-gray-dark">{product}</span>
                    </div>
                    <p className="text-xs text-golden-gray mb-4">
                      Product description and details will be shown here
                    </p>
                    <div className="flex items-center space-x-3 text-xs text-golden-gray">
                      <span>Status: Active</span>
                      <span>•</span>
                      <span>Services: 5</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 ml-2">
                    <button className="p-2 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-yellow-50 transition-all duration-200">
                      <Edit className="h-4 w-4" />
                    </button>
                    <button className="p-2 text-golden-gray hover:text-red-600 rounded-lg hover:bg-red-50 transition-all duration-200">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-golden-gray mx-auto mb-4" />
            <p className="text-golden-gray">
              {searchTerm ? 'No products found matching your search.' : 'No products found.'}
            </p>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="mt-2 text-golden-yellow hover:text-golden-yellow-dark text-sm"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* Statistics Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="golden-card p-6">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-xl">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-golden-gray">Total Products</p>
              <p className="text-2xl font-bold text-golden-gray-dark">{masterData.products.length}</p>
            </div>
          </div>
        </div>

        <div className="golden-card p-6">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-xl">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-golden-gray">Active Products</p>
              <p className="text-2xl font-bold text-golden-gray-dark">{masterData.products.length}</p>
            </div>
          </div>
        </div>

        <div className="golden-card p-6">
          <div className="flex items-center">
            <div className="bg-golden-yellow p-3 rounded-xl">
              <Package className="h-6 w-6 text-black" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-golden-gray">Services Linked</p>
              <p className="text-2xl font-bold text-golden-gray-dark">25</p>
            </div>
          </div>
        </div>
      </div>

      {/* Information Panel */}
      <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
        <h3 className="text-lg font-semibold text-golden-yellow mb-2">About Product Management</h3>
        <p className="text-golden-gray-dark text-sm leading-relaxed">
          Product Management allows you to define and organize the products within your organization. 
          Products serve as containers for related IT services and help in categorizing and managing 
          your service catalog effectively. Each product can have multiple services associated with it.
        </p>
      </div>
    </div>
  );
};

export default ProductManagement;
