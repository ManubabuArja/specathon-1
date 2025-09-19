import React from 'react';
import { motion } from 'framer-motion';
import { Activity, MapPin, AlertTriangle, Droplets } from 'lucide-react';

const FloodPredictionPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <Activity className="h-16 w-16 text-cyan-600 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Flood Prediction & Hospital Readiness</h1>
          <p className="text-gray-600 mb-8">Real-time flood risk assessment and hospital resource planning</p>
          
          <div className="bg-white rounded-lg shadow p-8 max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Module Features</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-cyan-600" />
                <span>Weather Integration</span>
              </div>
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                <span>Risk Assessment</span>
              </div>
              <div className="flex items-center space-x-2">
                <Droplets className="h-5 w-5 text-blue-600" />
                <span>Resource Planning</span>
              </div>
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span>Emergency Protocols</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default FloodPredictionPage;





