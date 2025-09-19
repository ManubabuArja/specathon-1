import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Phone, 
  MapPin, 
  Users, 
  AlertTriangle, 
  Heart, 
  Settings,
  Download,
  QrCode,
  CheckCircle,
  Clock,
  Wifi,
  WifiOff,
  X
} from 'lucide-react';
import MobileTrackingInterface from '../components/MobileTrackingInterface';

const MobileAppPage = () => {
  const [isAppInstalled, setIsAppInstalled] = useState(false);
  const [showTrackingInterface, setShowTrackingInterface] = useState(false);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    // Check if app is installed (in real implementation, check for PWA or native app)
    const checkAppStatus = () => {
      const appInstalled = localStorage.getItem('safetyAppInstalled') === 'true';
      setIsAppInstalled(appInstalled);
    };
    
    checkAppStatus();
    
    // Simulate connection status
    const interval = setInterval(() => {
      setIsConnected(Math.random() > 0.1); // 90% chance of being connected
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleInstallApp = () => {
    // In a real implementation, this would trigger PWA installation
    localStorage.setItem('safetyAppInstalled', 'true');
    setIsAppInstalled(true);
    alert('Safety App installed successfully! You can now use it offline.');
  };

  const handleOpenApp = () => {
    setShowTrackingInterface(true);
  };

  const handleEmergencyTrigger = (emergencyData) => {
    console.log('Emergency triggered:', emergencyData);
    // Handle emergency response
  };

  const handleLocationUpdate = (locationData) => {
    console.log('Location update:', locationData);
    // Handle location update
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Mobile Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <Shield className="h-6 w-6 text-red-400" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-white">Safety App</h1>
                <p className="text-xs text-gray-300">Accident Detection & Family Safety</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-green-400" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-400" />
              )}
              <span className="text-xs text-gray-300">
                {isConnected ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* App Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
        >
          <div className="text-center">
            <div className="p-4 bg-blue-50 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
              <Shield className="h-10 w-10 text-blue-600" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">Safety App</h2>
            <p className="text-gray-300 mb-4">
              {isAppInstalled 
                ? 'App is installed and ready to use' 
                : 'Install the app for offline safety tracking'
              }
            </p>
            
            {isAppInstalled ? (
              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-2 text-green-400">
                  <CheckCircle className="h-5 w-5" />
                  <span className="text-sm font-medium">Installed</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleOpenApp}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
                >
                  Open App
                </motion.button>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleInstallApp}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center space-x-2 mx-auto"
              >
                <Download className="h-5 w-5" />
                <span>Install App</span>
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold text-white">Features</h3>
          
          <div className="grid grid-cols-1 gap-4">
            {[
              {
                icon: AlertTriangle,
                title: 'Accident Detection',
                description: 'Automatic detection using phone sensors and speed monitoring',
                color: 'red'
              },
              {
                icon: Users,
                title: 'Family Notifications',
                description: 'Instant SMS alerts to family members during emergencies',
                color: 'blue'
              },
              {
                icon: MapPin,
                title: 'Location Sharing',
                description: 'Real-time location updates and emergency location sharing',
                color: 'green'
              },
              {
                icon: Heart,
                title: 'Health Monitoring',
                description: 'Heart rate and stress level monitoring for safety',
                color: 'purple'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + index * 0.1 }}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${
                    feature.color === 'red' ? 'bg-red-500/20' :
                    feature.color === 'blue' ? 'bg-blue-500/20' :
                    feature.color === 'green' ? 'bg-green-500/20' :
                    'bg-purple-500/20'
                  }`}>
                    <feature.icon className={`h-5 w-5 ${
                      feature.color === 'red' ? 'text-red-400' :
                      feature.color === 'blue' ? 'text-blue-400' :
                      feature.color === 'green' ? 'text-green-400' :
                      'text-purple-400'
                    }`} />
                  </div>
                  <div>
                    <h4 className="text-white font-medium mb-1">{feature.title}</h4>
                    <p className="text-gray-300 text-sm">{feature.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowTrackingInterface(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white py-4 px-4 rounded-xl flex flex-col items-center space-y-2"
            >
              <Shield className="h-6 w-6" />
              <span className="text-sm font-medium">Start Tracking</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => alert('Emergency contacts will be opened')}
              className="bg-red-600 hover:bg-red-700 text-white py-4 px-4 rounded-xl flex flex-col items-center space-y-2"
            >
              <AlertTriangle className="h-6 w-6" />
              <span className="text-sm font-medium">Emergency</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => alert('Family setup will be opened')}
              className="bg-green-600 hover:bg-green-700 text-white py-4 px-4 rounded-xl flex flex-col items-center space-y-2"
            >
              <Users className="h-6 w-6" />
              <span className="text-sm font-medium">Family Setup</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => window.open('/mobile-download', '_blank')}
              className="bg-gray-600 hover:bg-gray-700 text-white py-4 px-4 rounded-xl flex flex-col items-center space-y-2"
            >
              <Download className="h-6 w-6" />
              <span className="text-sm font-medium">Download App</span>
            </motion.button>
          </div>
        </motion.div>

        {/* App Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
        >
          <h3 className="text-lg font-semibold text-white mb-4">App Information</h3>
          
          <div className="space-y-3 text-sm text-gray-300">
            <div className="flex justify-between">
              <span>Version:</span>
              <span className="text-white">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span>Status:</span>
              <span className="text-green-400">Active</span>
            </div>
            <div className="flex justify-between">
              <span>Last Update:</span>
              <span className="text-white">{new Date().toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Family Members:</span>
              <span className="text-white">{familyMembers.length}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Mobile Tracking Interface Modal */}
      <AnimatePresence>
        {showTrackingInterface && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl max-w-md w-full mx-4 max-h-[90vh] overflow-hidden"
            >
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">Safety Tracking</h2>
                <button
                  onClick={() => setShowTrackingInterface(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              <div className="h-96 overflow-y-auto">
                <MobileTrackingInterface
                  onEmergencyTrigger={handleEmergencyTrigger}
                  onLocationUpdate={handleLocationUpdate}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MobileAppPage;
