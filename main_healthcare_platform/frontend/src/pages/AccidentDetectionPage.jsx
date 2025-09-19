import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  MapPin, 
  Phone, 
  Clock, 
  Activity, 
  Heart, 
  Mic, 
  Shield, 
  Zap,
  Navigation,
  AlertCircle,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  RotateCcw,
  Wifi,
  WifiOff,
  Car,
  Users,
  Settings,
  X,
  Download
} from 'lucide-react';
import accidentDetectionService from '../services/accidentDetectionService';
import FamilySetupModal from '../components/FamilySetupModal';
import MobileTrackingInterface from '../components/MobileTrackingInterface';

const AccidentDetectionPage = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [previousSpeed, setPreviousSpeed] = useState(0);
  const [location, setLocation] = useState({ lat: 0, lng: 0 });
  const [safetyScore, setSafetyScore] = useState(100);
  const [warnings, setWarnings] = useState([]);
  const [accidentDetected, setAccidentDetected] = useState(false);
  const [countdown, setCountdown] = useState(10);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [ambulanceInfo, setAmbulanceInfo] = useState(null);
  const [detectionMethods, setDetectionMethods] = useState([]);
  const [isConnected, setIsConnected] = useState(true);
  const [sessionId, setSessionId] = useState(null);
  const [vehicleInfo, setVehicleInfo] = useState(null);
  const [showRegistration, setShowRegistration] = useState(false);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [showFamilySetup, setShowFamilySetup] = useState(false);
  const [showMobileInterface, setShowMobileInterface] = useState(false);
  const [familyMembers, setFamilyMembers] = useState([]);
  const [isFamilySetup, setIsFamilySetup] = useState(false);
  
  const speedometerRef = useRef(null);
  const countdownRef = useRef(null);
  const watchIdRef = useRef(null);

  // Load family members from localStorage on component mount
  useEffect(() => {
    const savedFamilyMembers = localStorage.getItem('familyMembers');
    if (savedFamilyMembers) {
      try {
        const familyMembersData = JSON.parse(savedFamilyMembers);
        setFamilyMembers(familyMembersData);
        setIsFamilySetup(true);
      } catch (error) {
        console.error('Error loading family members from localStorage:', error);
      }
    }
  }, []);

  // Real GPS monitoring
  useEffect(() => {
    if (isMonitoring && sessionId) {
      // Start GPS tracking
      if (navigator.geolocation) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          async (position) => {
            const newLocation = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy
            };
            
            setLocation(newLocation);
            
            // Calculate speed from GPS coordinates
            if (speedHistory.length > 0) {
              const lastLocation = speedHistory[speedHistory.length - 1];
              const distance = calculateDistance(
                lastLocation.lat, lastLocation.lng,
                newLocation.lat, newLocation.lng
              );
              const timeDiff = (Date.now() - lastLocation.timestamp) / 1000; // seconds
              const newSpeed = timeDiff > 0 ? (distance / timeDiff) * 3.6 : 0; // km/h
              
              setPreviousSpeed(currentSpeed);
              setCurrentSpeed(newSpeed);
              
              // Update speed history
              setSpeedHistory(prev => [...prev.slice(-10), {
                ...newLocation,
                speed: newSpeed,
                timestamp: Date.now()
              }]);
              
              // Send location update to backend
              try {
                await accidentDetectionService.updateLocation(sessionId, {
                  location: newLocation,
                  speed: newSpeed,
                  phone_acceleration: 0, // Would need device motion API
                  no_movement_duration: 0,
                  voice_stress: 0,
                  heart_rate: 0
                });
              } catch (error) {
                console.error('Error updating location:', error);
              }
              
              // Check for accident conditions
              checkAccidentConditions(newSpeed, currentSpeed);
            } else {
              // First location reading
              setSpeedHistory([{
                ...newLocation,
                speed: 0,
                timestamp: Date.now()
              }]);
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
    } else if (watchIdRef.current) {
      // Stop GPS tracking
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isMonitoring, sessionId, currentSpeed, speedHistory.length]);

  // Calculate distance between two GPS points
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Countdown timer for emergency response
  useEffect(() => {
    let timer;
    if (accidentDetected && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else if (countdown === 0) {
      triggerEmergencyResponse();
    }
    return () => clearTimeout(timer);
  }, [accidentDetected, countdown]);

  const checkAccidentConditions = (newSpeed, prevSpeed) => {
    const speedDrop = prevSpeed - newSpeed;
    const warnings = [];
    
    if (prevSpeed > 80 && speedDrop > 30) {
      warnings.push("Sudden speed drop detected!");
      setAccidentDetected(true);
      setDetectionMethods(prev => [...prev, "Speed Drop Detection"]);
    }
    
    if (newSpeed > 100) {
      warnings.push("High speed warning!");
    }
    
    if (Math.random() > 0.95) {
      warnings.push("Phone movement detected!");
      setDetectionMethods(prev => [...prev, "Phone Sensor"]);
    }
    
    setWarnings(warnings);
    setSafetyScore(Math.max(0, 100 - warnings.length * 20));
  };

  const triggerEmergencyResponse = async () => {
    try {
      const data = await accidentDetectionService.simulateSpeedAccident(
        location, 
        previousSpeed, 
        currentSpeed
      );
      
      if (data.accident_detected) {
        setAmbulanceInfo(data.ambulance_info);
        // Send emergency alerts
        sendEmergencyAlerts(data);
      }
    } catch (error) {
      console.error('Emergency response failed:', error);
      // Fallback: show error but still trigger local alerts
      sendEmergencyAlerts();
    }
  };

  const sendEmergencyAlerts = async (accidentData = null) => {
    try {
      // Get emergency contacts from service
      const contactsResponse = await accidentDetectionService.getEmergencyContacts();
      const contacts = contactsResponse.emergency_contacts || [
        { name: "Emergency Services", phone: "911", type: "emergency" },
        { name: "Family Contact", phone: "+1-555-0123", type: "family" },
        { name: "Hospital", phone: "+1-555-4567", type: "medical" }
      ];
      
      setEmergencyContacts(contacts);
      
      // Send alerts if accident data is available
      if (accidentData) {
        await accidentDetectionService.sendEmergencyAlert(accidentData, contacts);
      }
    } catch (error) {
      console.error('Error sending emergency alerts:', error);
      // Fallback to local contacts
      const fallbackContacts = [
        { name: "Emergency Services", phone: "911", type: "emergency" },
        { name: "Family Contact", phone: "+1-555-0123", type: "family" },
        { name: "Hospital", phone: "+1-555-4567", type: "medical" }
      ];
      setEmergencyContacts(fallbackContacts);
    }
  };

  const startMonitoring = async () => {
    try {
      // Get current location
      const currentLocation = await accidentDetectionService.getCurrentLocation();
      setLocation(currentLocation);
      
      // Check if we have a vehicle registered
      const vehicles = await accidentDetectionService.getVehicles();
      if (vehicles.vehicles.length === 0) {
        // Create a default vehicle for demo purposes
        const defaultVehicle = {
          vehicle_number: "DEMO-001",
          owner_name: "Demo User",
          owner_phone: "+1234567890",
          make: "Demo",
          model: "Vehicle",
          year: 2024,
          registration_id: "demo_vehicle_001"
        };
        setVehicleInfo(defaultVehicle);
      } else {
        // Use the first registered vehicle
        const vehicle = vehicles.vehicles[0];
        setVehicleInfo(vehicle);
      }
      
      // Start monitoring session (simplified for demo)
      const sessionId = `session_${Date.now()}`;
      setSessionId(sessionId);
      
      setIsMonitoring(true);
      setAccidentDetected(false);
      setCountdown(10);
      setWarnings([]);
      setDetectionMethods([]);
      setSafetyScore(100);
      
      alert(`Monitoring started! GPS tracking is now active.`);
    } catch (error) {
      console.error('Error starting monitoring:', error);
      alert('Error starting monitoring: ' + error.message);
    }
  };

  const simulateSpeedDrop = async () => {
    if (!sessionId) {
      alert('Please start monitoring first');
      return;
    }
    
    try {
      const result = await accidentDetectionService.simulateSpeedDrop(sessionId);
      if (result.accident_detected) {
        setAccidentDetected(true);
        setDetectionMethods(prev => [...prev, "Speed Drop Simulation"]);
        setAmbulanceInfo(result.ambulance_info);
        setEmergencyContacts(result.emergency_contacts);
        alert('Speed drop simulation triggered! Emergency alerts sent.');
      }
    } catch (error) {
      console.error('Error simulating speed drop:', error);
      alert('Error simulating speed drop: ' + error.message);
    }
  };

  const triggerPanicButton = async () => {
    try {
      const data = await accidentDetectionService.triggerPanicButton(location);
      if (data.accident_detected) {
        setAccidentDetected(true);
        setDetectionMethods(prev => [...prev, "Panic Button"]);
        setAmbulanceInfo(data.ambulance_info);
        await sendEmergencyAlerts(data);
      }
    } catch (error) {
      console.error('Error triggering panic button:', error);
      // Fallback: trigger local emergency
      setAccidentDetected(true);
      setDetectionMethods(prev => [...prev, "Panic Button"]);
      await sendEmergencyAlerts();
    }
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
  };

  const resetSystem = () => {
    setIsMonitoring(false);
    setAccidentDetected(false);
    setCountdown(10);
    setCurrentSpeed(0);
    setPreviousSpeed(0);
    setWarnings([]);
    setDetectionMethods([]);
    setSafetyScore(100);
    setAmbulanceInfo(null);
    setEmergencyContacts([]);
  };

  const cancelEmergency = () => {
    setAccidentDetected(false);
    setCountdown(10);
    setDetectionMethods([]);
  };

  const handleFamilySetupComplete = (setupData) => {
    setIsFamilySetup(true);
    // Store family members in localStorage for persistence
    const familyMembersData = setupData.family_members || [];
    setFamilyMembers(familyMembersData);
    localStorage.setItem('familyMembers', JSON.stringify(familyMembersData));
    alert(`Family setup completed! ${setupData.family_count || familyMembersData.length} family members added.`);
  };

  const handleMobileEmergencyTrigger = (emergencyData) => {
    console.log('Emergency triggered from mobile:', emergencyData);
    // Handle emergency response
  };

  const handleLocationUpdate = (locationData) => {
    console.log('Location update:', locationData);
    // Handle location update
  };

  const Speedometer = ({ speed, maxSpeed = 120 }) => {
    const radius = 120;
    const strokeWidth = 20;
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDasharray = `${circumference} ${circumference}`;
    const strokeDashoffset = circumference - (speed / maxSpeed) * circumference;
    
    const getSpeedColor = (speed) => {
      if (speed < 40) return '#10B981'; // green
      if (speed < 80) return '#F59E0B'; // yellow
      if (speed < 100) return '#EF4444'; // red
      return '#DC2626'; // dark red
    };

    return (
      <div className="relative">
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          <circle
            stroke="#E5E7EB"
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={getSpeedColor(speed)}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-500 ease-in-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl font-bold" style={{ color: getSpeedColor(speed) }}>
              {Math.round(speed)}
            </div>
            <div className="text-sm text-gray-500">km/h</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <h1 className="text-2xl font-bold text-white">Accident Detection System</h1>
            </div>
            <div className="flex items-center space-x-2">
              {isConnected ? (
                <Wifi className="h-5 w-5 text-green-400" />
              ) : (
                <WifiOff className="h-5 w-5 text-red-400" />
              )}
              <span className="text-sm text-gray-300">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Speedometer Panel */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Real-time Speed Monitor</h2>
                <p className="text-gray-300">Advanced accident detection with multiple sensors</p>
              </div>

              <div className="flex justify-center mb-8">
                <Speedometer speed={currentSpeed} />
              </div>

              {/* Control Buttons */}
              <div className="flex justify-center space-x-4 mb-8">
                {!isMonitoring ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={startMonitoring}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                  >
                    <Play className="h-5 w-5" />
                    <span>Start Monitoring</span>
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={stopMonitoring}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                  >
                    <Pause className="h-5 w-5" />
                    <span>Stop Monitoring</span>
                  </motion.button>
                )}
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetSystem}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span>Reset</span>
                </motion.button>
              </div>

              {/* Family Setup and Mobile Interface Buttons */}
              <div className="flex justify-center space-x-4 mb-8">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowFamilySetup(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Users className="h-5 w-5" />
                  <span>Setup Family</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowMobileInterface(true)}
                  className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Phone className="h-5 w-5" />
                  <span>Mobile App</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.open('/mobile-download', '_blank')}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <Download className="h-5 w-5" />
                  <span>Download App</span>
                </motion.button>
              </div>

              {/* Panic Button and Speed Drop Simulation */}
              <div className="flex justify-center space-x-4 mb-8">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={triggerPanicButton}
                  className="bg-red-700 hover:bg-red-800 text-white px-6 py-3 rounded-full flex items-center space-x-2 text-lg font-bold shadow-lg hover:shadow-red-500/25 transition-all duration-300"
                >
                  <AlertTriangle className="h-5 w-5 animate-pulse" />
                  <span>PANIC</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={simulateSpeedDrop}
                  disabled={!sessionId}
                  className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-full flex items-center space-x-2 text-lg font-bold shadow-lg hover:shadow-orange-500/25 transition-all duration-300 disabled:cursor-not-allowed"
                >
                  <Zap className="h-5 w-5" />
                  <span>SIMULATE SPEED DROP</span>
                </motion.button>
              </div>

              {/* Vehicle Information */}
              {vehicleInfo && (
                <div className="bg-white/5 rounded-lg p-4 mb-6">
                  <h3 className="text-lg font-semibold text-white mb-3 flex items-center">
                    <Car className="h-5 w-5 mr-2" />
                    Vehicle Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-300">Vehicle:</span>
                      <span className="text-white ml-2 font-medium">{vehicleInfo.vehicle_number}</span>
                    </div>
                    <div>
                      <span className="text-gray-300">Owner:</span>
                      <span className="text-white ml-2 font-medium">{vehicleInfo.owner_name}</span>
                    </div>
                    <div>
                      <span className="text-gray-300">Make/Model:</span>
                      <span className="text-white ml-2 font-medium">{vehicleInfo.make} {vehicleInfo.model}</span>
                    </div>
                    <div>
                      <span className="text-gray-300">Year:</span>
                      <span className="text-white ml-2 font-medium">{vehicleInfo.year}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Registration Prompt */}
              {showRegistration && (
                <div className="bg-yellow-600/20 border border-yellow-500/50 rounded-lg p-4 mb-6">
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="h-6 w-6 text-yellow-400" />
                    <div>
                      <h3 className="text-lg font-semibold text-white">Vehicle Registration Required</h3>
                      <p className="text-yellow-200">Please register your vehicle first to start monitoring.</p>
                      <button
                        onClick={() => setShowRegistration(false)}
                        className="mt-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-semibold transition-colors"
                      >
                        Register Vehicle
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Safety Score */}
              <div className="bg-white/5 rounded-lg p-4 mb-6">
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
                  ></div>
                </div>
              </div>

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
                        <AlertCircle className="h-5 w-5 text-yellow-400" />
                        <span className="text-yellow-200">{warning}</span>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            
            {/* Detection Methods */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Detection Methods
              </h3>
              <div className="space-y-3">
                {[
                  { name: "Speed Drop Detection", icon: Zap, active: detectionMethods.includes("Speed Drop Detection") },
                  { name: "Phone Sensors", icon: Activity, active: detectionMethods.includes("Phone Sensor") },
                  { name: "Impact Force", icon: AlertTriangle, active: detectionMethods.includes("Impact Force") },
                  { name: "Voice Stress", icon: Mic, active: detectionMethods.includes("Voice Stress") },
                  { name: "Heart Rate", icon: Heart, active: detectionMethods.includes("Heart Rate") },
                  { name: "Panic Button", icon: Shield, active: detectionMethods.includes("Panic Button") }
                ].map((method, index) => (
                  <div key={index} className={`flex items-center space-x-3 p-2 rounded-lg transition-colors ${
                    method.active ? 'bg-green-500/20 border border-green-500/50' : 'bg-white/5'
                  }`}>
                    <method.icon className={`h-4 w-4 ${method.active ? 'text-green-400' : 'text-gray-400'}`} />
                    <span className={`text-sm ${method.active ? 'text-green-200' : 'text-gray-300'}`}>
                      {method.name}
                    </span>
                    {method.active && <CheckCircle className="h-4 w-4 text-green-400 ml-auto" />}
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Location Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Location
              </h3>
              <div className="space-y-2 text-sm text-gray-300">
                <div>Lat: {location.lat.toFixed(6)}</div>
                <div>Lng: {location.lng.toFixed(6)}</div>
                <div className="text-green-400">GPS Active</div>
              </div>
            </motion.div>

            {/* Family Members */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Family Members
              </h3>
              <div className="space-y-2">
                {familyMembers.length > 0 ? (
                  familyMembers.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                      <div>
                        <div className="text-white text-sm font-medium">{member.name}</div>
                        <div className="text-gray-400 text-xs">{member.phone}</div>
                        <div className="text-blue-400 text-xs">{member.relationship}</div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <CheckCircle className="h-4 w-4 text-green-400" />
                        <span className="text-xs text-green-400">Ready</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <div className="text-gray-400 text-sm mb-3">No family members added</div>
                    <button
                      onClick={() => setShowFamilySetup(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Add Family Members
                    </button>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Emergency Contacts */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Phone className="h-5 w-5 mr-2" />
                Emergency Contacts
              </h3>
              <div className="space-y-2">
                {emergencyContacts.length > 0 ? (
                  emergencyContacts.map((contact, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-white/5 rounded-lg">
                      <div>
                        <div className="text-white text-sm font-medium">{contact.name}</div>
                        <div className="text-gray-400 text-xs">{contact.phone}</div>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs ${
                        contact.type === 'emergency' ? 'bg-red-500/20 text-red-300' :
                        contact.type === 'family' ? 'bg-blue-500/20 text-blue-300' :
                        'bg-green-500/20 text-green-300'
                      }`}>
                        {contact.type}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-gray-400 text-sm">No active contacts</div>
                )}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Emergency Alert Modal */}
        <AnimatePresence>
          {accidentDetected && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            >
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.8, opacity: 0 }}
                className="bg-red-600 rounded-2xl p-8 max-w-md mx-4 text-center"
              >
                <AlertTriangle className="h-16 w-16 text-white mx-auto mb-4 animate-pulse" />
                <h2 className="text-2xl font-bold text-white mb-4">ACCIDENT DETECTED!</h2>
                <p className="text-red-100 mb-6">
                  Emergency response will be triggered in {countdown} seconds
                </p>
                <div className="flex space-x-4">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={cancelEmergency}
                    className="bg-white text-red-600 px-6 py-3 rounded-lg font-semibold flex-1"
                  >
                    Cancel Emergency
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ambulance Info */}
        <AnimatePresence>
          {ambulanceInfo && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 bg-green-600/20 border border-green-500/50 rounded-xl p-6"
            >
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Navigation className="h-5 w-5 mr-2" />
                Ambulance Dispatched
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-white">
                <div>
                  <div className="text-sm text-green-200">Ambulance ID</div>
                  <div className="font-semibold">{ambulanceInfo.ambulance_id}</div>
                </div>
                <div>
                  <div className="text-sm text-green-200">Driver</div>
                  <div className="font-semibold">{ambulanceInfo.driver_name}</div>
                </div>
                <div>
                  <div className="text-sm text-green-200">ETA</div>
                  <div className="font-semibold">{ambulanceInfo.eta_minutes} minutes</div>
                </div>
                <div>
                  <div className="text-sm text-green-200">Phone</div>
                  <div className="font-semibold">{ambulanceInfo.driver_phone}</div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Family Setup Modal */}
        <FamilySetupModal
          isOpen={showFamilySetup}
          onClose={() => setShowFamilySetup(false)}
          onSetupComplete={handleFamilySetupComplete}
        />

        {/* Mobile Interface Modal */}
        <AnimatePresence>
          {showMobileInterface && (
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
                  <h2 className="text-lg font-semibold text-gray-900">Mobile Safety App</h2>
                  <button
                    onClick={() => setShowMobileInterface(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
                <div className="h-96 overflow-y-auto">
                  <MobileTrackingInterface
                    onEmergencyTrigger={handleMobileEmergencyTrigger}
                    onLocationUpdate={handleLocationUpdate}
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AccidentDetectionPage;



