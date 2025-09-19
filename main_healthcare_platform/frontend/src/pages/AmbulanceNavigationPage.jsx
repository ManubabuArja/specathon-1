import React from 'react';
import { motion } from 'framer-motion';
import { Siren, MapPin, Clock, Navigation } from 'lucide-react';

const AmbulanceNavigationPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Siren className="h-16 w-16 text-orange-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Smart Ambulance Navigation</h1>
          <p className="text-gray-600 mb-8">Intelligent ambulance routing with real-time traffic analysis and hospital availability</p>
          
          <div className="bg-white rounded-lg shadow p-8 max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Module Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="flex items-center space-x-2">
                <Navigation className="h-5 w-5 text-blue-600" />
                <span>Traffic Analysis</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-green-600" />
                <span>Hospital Availability</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-purple-600" />
                <span>Route Optimization</span>
              </div>
              <div className="flex items-center space-x-2">
                <Siren className="h-5 w-5 text-red-600" />
                <span>ETA Predictions</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AmbulanceNavigationPage;
