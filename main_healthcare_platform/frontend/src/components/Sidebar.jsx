import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { X, Home, Activity, Heart, AlertTriangle, Siren, Settings, BarChart3, Car } from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3, color: 'text-blue-600' },
    { name: 'Flood Prediction', path: '/flood-prediction', icon: Activity, color: 'text-cyan-600' },
    { name: 'Health Analysis', path: '/health-analysis', icon: Heart, color: 'text-green-600' },
    { name: 'Patient Monitoring', path: '/patient-monitoring', icon: Activity, color: 'text-purple-600' },
    { name: 'Accident Detection', path: '/accident-detection', icon: AlertTriangle, color: 'text-red-600' },
    { name: 'Vehicle Registration', path: '/vehicle-registration', icon: Car, color: 'text-indigo-600' },
    { name: 'Ambulance Navigation', path: '/ambulance-navigation', icon: Siren, color: 'text-orange-600' },
    { name: 'Additional Features', path: '/additional-features', icon: Settings, color: 'text-gray-600' }
  ];

  const isActive = (path) => location.pathname === path;

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl z-50 lg:hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">H</span>
              </div>
              <span className="text-lg font-bold gradient-text">HealthCare</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive(item.path)
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isActive(item.path) ? 'text-blue-600' : item.color}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">JS</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Dr. John Smith</p>
                <p className="text-xs text-gray-500">Emergency Medicine</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
