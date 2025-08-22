import React, { useState } from 'react';
import { useServices } from '../context/ServiceContext';
import { Tag, Shield, User, Plus, Edit, Trash2, Settings } from 'lucide-react';

const MasterDataManagement: React.FC = () => {
  const { masterData } = useServices();
  const [activeTab, setActiveTab] = useState<'categories' | 'slaTypes' | 'serviceOwners'>('categories');

  const tabs = [
    { id: 'categories', label: 'Categories', icon: Tag, data: masterData.categories },
    { id: 'slaTypes', label: 'SLA Types', icon: Shield, data: masterData.slaTypes },
    { id: 'serviceOwners', label: 'Service Owners', icon: User, data: masterData.serviceOwners },
  ];

  const currentTab = tabs.find(tab => tab.id === activeTab)!;;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="golden-card p-6">
        <div className="flex items-center space-x-3">
          <div className="bg-golden-yellow p-3 rounded-xl">
            <Settings className="h-6 w-6 text-black" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-golden-gray-dark">Master Data Management</h2>
            <p className="text-golden-gray">Manage dropdown options for service catalog</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="golden-card">
        <div className="border-b border-yellow-100">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'border-golden-yellow text-golden-yellow'
                      : 'border-transparent text-golden-gray hover:text-golden-gray-dark hover:border-yellow-200'
                  }`}
                >
                  <Icon className="h-4 w-4 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-golden-gray-dark">
              {currentTab.label}
            </h3>
            <button className="golden-button-primary inline-flex items-center">
              <Plus className="h-4 w-4 mr-2" />
              Add New
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentTab.data.map((item, index) => (
              <div key={index} className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 flex items-center justify-between hover:bg-yellow-100 transition-colors duration-200">
                <span className="text-sm font-semibold text-golden-gray-dark">{item}</span>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-golden-gray hover:text-golden-yellow rounded-lg hover:bg-white transition-all duration-200">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-golden-gray hover:text-red-600 rounded-lg hover:bg-white transition-all duration-200">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {currentTab.data.length === 0 && (
            <div className="text-center py-12">
              <p className="text-golden-gray">No {currentTab.label.toLowerCase()} found.</p>
            </div>
          )}
        </div>
      </div>

      {/* Information Panel */}
      <div className="bg-yellow-50 p-6 rounded-xl border border-yellow-200">
        <h3 className="text-lg font-semibold text-golden-yellow mb-2">About Master Data</h3>
        <p className="text-golden-gray-dark text-sm leading-relaxed">
          Master data management ensures consistency across all service catalog entries. 
          These dropdown options are used throughout the system to maintain data integrity 
          and provide standardized categorization for all IT services.
        </p>
      </div>
    </div>
  );
};

export default MasterDataManagement;