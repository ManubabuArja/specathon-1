import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  Phone, 
  Shield, 
  AlertTriangle, 
  Heart, 
  Users, 
  CheckCircle,
  XCircle,
  Play,
  Pause,
  RotateCcw,
  Wifi,
  WifiOff,
  Car,
  Navigation,
  Clock,
  Zap
} from 'lucide-react';

const MobileTrackingInterface = ({ onEmergencyTrigger, onLocationUpdate }) => {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState({ lat: 0, lng: 0 });
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [safetyScore, setSafetyScore] = useState(100);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [isConnected, setIsConnected] = useState(true);
  const [trackingId, setTrackingId] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [warnings, setWarnings] = useState([]);

  // Simulate GPS tracking
  useEffect(() => {
    let watchId;
    if (isTracking && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          setCurrentLocation(newLocation);
          setLastUpdate(new Date());
          
          // Simulate speed calculation
          const simulatedSpeed = Math.random() * 80 + 20; // 20-100 km/h
          setCurrentSpeed(simulatedSpeed);
          
          // Update safety score based on speed
          const newSafetyScore = Math.max(0, 100 - (simulatedSpeed - 50) * 2);
          setSafetyScore(newSafetyScore);
          
          // Check for warnings
          const newWarnings = [];
          if (simulatedSpeed > 80) {
            newWarnings.push('High speed detected');
          }
          if (simulatedSpeed < 5 && isTracking) {
            newWarnings.push('Vehicle stopped');
          }
          setWarnings(newWarnings);
          
          // Send location update to parent
          if (onLocationUpdate) {
            onLocationUpdate({
              location: newLocation,
              speed: simulatedSpeed,
              timestamp: new Date()
            });
          }
        },
        (error) => {
          console.error('GPS error:', error);
          setIsConnected(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 1000
        }
      );
    }

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isTracking, onLocationUpdate]);

  const startTracking = async () => {
    try {
      // Get current location first
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const location = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            };
            setCurrentLocation(location);
            
            // Setup phone tracking (simplified for demo)
            const trackingId = `mobile_${Date.now()}`;
            setTrackingId(trackingId);
            setIsTracking(true);
            setIsConnected(true);
            
            // Store tracking session in localStorage
            localStorage.setItem('trackingSession', JSON.stringify({
              trackingId,
              startTime: new Date().toISOString(),
              isActive: true
            }));
            
            alert('Mobile tracking started! Your location is being monitored.');
          },
          (error) => {
            console.error('Error getting location:', error);
            alert('Unable to get your location. Please enable location services and try again.');
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          }
        );
      } else {
        alert('Geolocation is not supported by this browser. Please use a modern browser.');
      }
    } catch (error) {
      console.error('Error starting tracking:', error);
      alert('Error starting tracking. Please try again.');
    }
  };

  const stopTracking = () => {
    setIsTracking(false);
    setCurrentSpeed(0);
    setSafetyScore(100);
    setWarnings([]);
    
    // Clear tracking session from localStorage
    localStorage.removeItem('trackingSession');
    alert('Mobile tracking stopped.');
  };

  const triggerEmergency = async () => {
    try {
      const emergencyData = {
        user_id: `user_${Date.now()}`,
        location: currentLocation,
        type: 'accident',
        timestamp: new Date().toISOString()
      };

      const response = await fetch('http://localhost:8000/api/accident/mobile/emergency-trigger', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emergencyData)
      });

      if (response.ok) {
        const result = await response.json();
        if (onEmergencyTrigger) {
          onEmergencyTrigger(result);
        }
        alert('Emergency alert sent to family members!');
      } else {
        throw new Error('Failed to send emergency alert');
      }
    } catch (error) {
      console.error('Error triggering emergency:', error);
      alert('Error sending emergency alert. Please try again.');
    }
  };

  const sendLocationUpdate = async () => {
    try {
      const locationData = {
        location: currentLocation,
        speed: currentSpeed,
        timestamp: new Date().toISOString()
      };

      const response = await fetch(`http://localhost:8000/api/accident/family-notifications/user_${Date.now()}/send-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(locationData)
      });

      if (response.ok) {
        alert('Location update sent to family members!');
      }
    } catch (error) {
      console.error('Error sending location update:', error);
    }
  };

  const getSpeedColor = (speed) => {
    if (speed < 40) return '#10B981'; // green
    if (speed < 80) return '#F59E0B'; // yellow
    if (speed < 100) return '#EF4444'; // red
    return '#DC2626'; // dark red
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
                <h1 className="text-lg font-bold text-white">Safety Tracker</h1>
                <p className="text-xs text-gray-300">Mobile Accident Detection</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-green-400" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-400" />
              )}
              <span className="text-xs text-gray-300">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Speed Display */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
        >
          <div className="text-center">
            <h2 className="text-lg font-semibold text-white mb-4">Current Speed</h2>
            <div className="relative inline-block">
              <div className="text-6xl font-bold" style={{ color: getSpeedColor(currentSpeed) }}>
                {Math.round(currentSpeed)}
              </div>
              <div className="text-sm text-gray-300">km/h</div>
            </div>
          </div>
        </motion.div>

        {/* Safety Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-white font-medium">Safety Score</span>
            <span className="text-2xl font-bold" style={{ color: safetyScore > 70 ? '#10B981' : safetyScore > 40 ? '#F59E0B' : '#EF4444' }}>
              {safetyScore}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="h-2 rounded-full transition-all duration-500"
              style={{ 
                width: `${safetyScore}%`,
                backgroundColor: safetyScore > 70 ? '#10B981' : safetyScore > 40 ? '#F59E0B' : '#EF4444'
              }}
            />
          </div>
        </motion.div>

        {/* Location Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
        >
          <div className="flex items-center space-x-3 mb-3">
            <MapPin className="h-5 w-5 text-blue-400" />
            <h3 className="text-white font-medium">Location</h3>
          </div>
          <div className="space-y-1 text-sm text-gray-300">
            <div>Lat: {currentLocation.lat.toFixed(6)}</div>
            <div>Lng: {currentLocation.lng.toFixed(6)}</div>
            <div className="text-green-400">GPS Active</div>
            {lastUpdate && (
              <div className="text-xs text-gray-400">
                Last update: {lastUpdate.toLocaleTimeString()}
              </div>
            )}
          </div>
        </motion.div>

        {/* Warnings */}
        <AnimatePresence>
          {warnings.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-2"
            >
              {warnings.map((warning, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-yellow-500/20 border border-yellow-500/50 rounded-lg p-3 flex items-center space-x-2"
                >
                  <AlertTriangle className="h-4 w-4 text-yellow-400" />
                  <span className="text-yellow-200 text-sm">{warning}</span>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Control Buttons */}
        <div className="space-y-4">
          {/* Main Control */}
          <div className="flex space-x-3">
            {!isTracking ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={startTracking}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 px-6 rounded-xl flex items-center justify-center space-x-2 font-semibold"
              >
                <Play className="h-5 w-5" />
                <span>Start Tracking</span>
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={stopTracking}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-4 px-6 rounded-xl flex items-center justify-center space-x-2 font-semibold"
              >
                <Pause className="h-5 w-5" />
                <span>Stop Tracking</span>
              </motion.button>
            )}
          </div>

          {/* Secondary Controls */}
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={sendLocationUpdate}
              disabled={!isTracking}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-3 px-4 rounded-lg flex items-center justify-center space-x-2 font-medium disabled:cursor-not-allowed"
            >
              <MapPin className="h-4 w-4" />
              <span>Send Location</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={triggerEmergency}
              className="bg-red-700 hover:bg-red-800 text-white py-3 px-4 rounded-lg flex items-center justify-center space-x-2 font-medium"
            >
              <AlertTriangle className="h-4 w-4" />
              <span>Emergency</span>
            </motion.button>
          </div>
        </div>

        {/* Family Members Status */}
        {familyMembers.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
          >
            <div className="flex items-center space-x-3 mb-3">
              <Users className="h-5 w-5 text-green-400" />
              <h3 className="text-white font-medium">Family Members</h3>
            </div>
            <div className="space-y-2">
              {familyMembers.map((member, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Heart className="h-4 w-4 text-red-400" />
                    <div>
                      <div className="text-white text-sm font-medium">{member.name}</div>
                      <div className="text-gray-400 text-xs">{member.relationship}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <CheckCircle className="h-4 w-4 text-green-400" />
                    <span className="text-xs text-green-400">Ready</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tracking Status */}
        {trackingId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20"
          >
            <div className="flex items-center space-x-3 mb-2">
              <Clock className="h-5 w-5 text-blue-400" />
              <h3 className="text-white font-medium">Tracking Status</h3>
            </div>
            <div className="text-sm text-gray-300">
              <div>ID: {trackingId}</div>
              <div>Status: {isTracking ? 'Active' : 'Inactive'}</div>
              <div>Family Members: {familyMembers.length}</div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MobileTrackingInterface;
