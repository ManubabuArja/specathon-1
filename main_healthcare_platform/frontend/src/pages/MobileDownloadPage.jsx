import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  Smartphone, 
  Shield, 
  MapPin, 
  Users, 
  AlertTriangle, 
  CheckCircle,
  QrCode,
  ExternalLink,
  ArrowRight,
  Wifi,
  WifiOff,
  Clock,
  Heart
} from 'lucide-react';

const MobileDownloadPage = () => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const handleDownload = (platform) => {
    setIsDownloading(true);
    setDownloadProgress(0);
    
    // Simulate download progress
    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsDownloading(false);
          alert(`${platform} app download completed!`);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const downloadLinks = {
    android: {
      url: 'https://play.google.com/store/apps/details?id=com.safetyapp.accidentdetection',
      name: 'Safety App - Accident Detection',
      version: '1.0.0',
      size: '15.2 MB',
      requirements: 'Android 8.0+',
      features: [
        'Real-time GPS tracking',
        'Accident detection',
        'Family notifications',
        'Emergency alerts',
        'Offline mode support'
      ]
    },
    ios: {
      url: 'https://apps.apple.com/app/safety-app-accident-detection/id123456789',
      name: 'Safety App - Accident Detection',
      version: '1.0.0',
      size: '18.7 MB',
      requirements: 'iOS 12.0+',
      features: [
        'Real-time GPS tracking',
        'Accident detection',
        'Family notifications',
        'Emergency alerts',
        'Siri integration'
      ]
    },
    web: {
      url: 'https://safety-app.example.com/install',
      name: 'Safety App - Web Version',
      version: '1.0.0',
      size: '5.1 MB',
      requirements: 'Modern browser with GPS support',
      features: [
        'Progressive Web App',
        'Real-time GPS tracking',
        'Family notifications',
        'Works offline',
        'No installation required'
      ]
    }
  };

  const qrCodeData = {
    android: 'https://play.google.com/store/apps/details?id=com.safetyapp.accidentdetection',
    ios: 'https://apps.apple.com/app/safety-app-accident-detection/id123456789',
    web: 'https://safety-app.example.com/install'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="p-3 bg-red-500/20 rounded-full">
                <Shield className="h-8 w-8 text-red-400" />
              </div>
              <h1 className="text-3xl font-bold text-white">Safety App Download</h1>
            </div>
            <p className="text-gray-300 text-lg">
              Download the Safety App for real-time accident detection and family safety
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* App Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20 mb-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6 text-center">App Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: MapPin,
                title: 'GPS Tracking',
                description: 'Real-time location monitoring with high accuracy',
                color: 'blue'
              },
              {
                icon: AlertTriangle,
                title: 'Accident Detection',
                description: 'Automatic detection using phone sensors and speed monitoring',
                color: 'red'
              },
              {
                icon: Users,
                title: 'Family Alerts',
                description: 'Instant SMS notifications to family members during emergencies',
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
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className={`p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center ${
                  feature.color === 'blue' ? 'bg-blue-500/20' :
                  feature.color === 'red' ? 'bg-red-500/20' :
                  feature.color === 'green' ? 'bg-green-500/20' :
                  'bg-purple-500/20'
                }`}>
                  <feature.icon className={`h-8 w-8 ${
                    feature.color === 'blue' ? 'text-blue-400' :
                    feature.color === 'red' ? 'text-red-400' :
                    feature.color === 'green' ? 'text-green-400' :
                    'text-purple-400'
                  }`} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-gray-300 text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Download Options */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Android */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
          >
            <div className="text-center mb-6">
              <div className="p-4 bg-green-500/20 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Smartphone className="h-10 w-10 text-green-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Android App</h3>
              <p className="text-gray-300 text-sm mb-4">Download for Android devices</p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Version:</span>
                <span className="text-white">{downloadLinks.android.version}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Size:</span>
                <span className="text-white">{downloadLinks.android.size}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Requirements:</span>
                <span className="text-white">{downloadLinks.android.requirements}</span>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <h4 className="text-white font-medium">Features:</h4>
              {downloadLinks.android.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDownload('Android')}
                disabled={isDownloading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Download className="h-5 w-5" />
                <span>{isDownloading ? 'Downloading...' : 'Download for Android'}</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.open(downloadLinks.android.url, '_blank')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
              >
                <ExternalLink className="h-4 w-4" />
                <span>View on Play Store</span>
              </motion.button>

              <div className="text-center">
                <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                <p className="text-xs text-gray-400">Scan QR code to download</p>
              </div>
            </div>
          </motion.div>

          {/* iOS */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
          >
            <div className="text-center mb-6">
              <div className="p-4 bg-blue-500/20 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Smartphone className="h-10 w-10 text-blue-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">iOS App</h3>
              <p className="text-gray-300 text-sm mb-4">Download for iPhone and iPad</p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Version:</span>
                <span className="text-white">{downloadLinks.ios.version}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Size:</span>
                <span className="text-white">{downloadLinks.ios.size}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Requirements:</span>
                <span className="text-white">{downloadLinks.ios.requirements}</span>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <h4 className="text-white font-medium">Features:</h4>
              {downloadLinks.ios.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDownload('iOS')}
                disabled={isDownloading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Download className="h-5 w-5" />
                <span>{isDownloading ? 'Downloading...' : 'Download for iOS'}</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.open(downloadLinks.ios.url, '_blank')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
              >
                <ExternalLink className="h-4 w-4" />
                <span>View on App Store</span>
              </motion.button>

              <div className="text-center">
                <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                <p className="text-xs text-gray-400">Scan QR code to download</p>
              </div>
            </div>
          </motion.div>

          {/* Web App */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
          >
            <div className="text-center mb-6">
              <div className="p-4 bg-purple-500/20 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                <Wifi className="h-10 w-10 text-purple-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Web App</h3>
              <p className="text-gray-300 text-sm mb-4">Progressive Web App - No installation required</p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Version:</span>
                <span className="text-white">{downloadLinks.web.version}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Size:</span>
                <span className="text-white">{downloadLinks.web.size}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Requirements:</span>
                <span className="text-white">{downloadLinks.web.requirements}</span>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              <h4 className="text-white font-medium">Features:</h4>
              {downloadLinks.web.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm text-gray-300">
                  <CheckCircle className="h-4 w-4 text-green-400" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDownload('Web')}
                disabled={isDownloading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Download className="h-5 w-5" />
                <span>{isDownloading ? 'Installing...' : 'Install Web App'}</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.open(downloadLinks.web.url, '_blank')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open in Browser</span>
              </motion.button>

              <div className="text-center">
                <QrCode className="h-16 w-16 text-gray-400 mx-auto mb-2" />
                <p className="text-xs text-gray-400">Scan QR code to open</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Download Progress */}
        {isDownloading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
          >
            <div className="text-center">
              <h3 className="text-lg font-semibold text-white mb-4">Download Progress</h3>
              <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
                <div 
                  className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${downloadProgress}%` }}
                />
              </div>
              <p className="text-gray-300">{downloadProgress}% Complete</p>
            </div>
          </motion.div>
        )}

        {/* Installation Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20"
        >
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Installation Instructions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="p-4 bg-blue-500/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-blue-400">1</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Download</h3>
              <p className="text-gray-300 text-sm">Choose your platform and download the app</p>
            </div>
            <div className="text-center">
              <div className="p-4 bg-green-500/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-green-400">2</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Install</h3>
              <p className="text-gray-300 text-sm">Follow the installation prompts on your device</p>
            </div>
            <div className="text-center">
              <div className="p-4 bg-purple-500/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl font-bold text-purple-400">3</span>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Setup</h3>
              <p className="text-gray-300 text-sm">Configure family members and start tracking</p>
            </div>
          </div>
        </motion.div>

        {/* Support */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-8 bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20"
        >
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Need Help?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center">
              <Clock className="h-12 w-12 text-blue-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">24/7 Support</h3>
              <p className="text-gray-300 text-sm">Get help anytime with our round-the-clock support</p>
            </div>
            <div className="text-center">
              <Heart className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Safety First</h3>
              <p className="text-gray-300 text-sm">Your safety and privacy are our top priorities</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default MobileDownloadPage;

