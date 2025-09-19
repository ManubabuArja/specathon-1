import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Heart, 
  AlertTriangle, 
  Siren, 
  BarChart3, 
  Settings,
  ArrowRight,
  Shield,
  Zap,
  Users,
  Globe,
  CheckCircle
} from 'lucide-react';

const HomePage = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    activeAlerts: 0,
    ambulancesDeployed: 0,
    hospitalsConnected: 0
  });

  const modules = [
    {
      id: 'flood-prediction',
      name: 'Flood Prediction & Hospital Readiness',
      description: 'Real-time flood risk assessment and hospital resource planning',
      icon: Globe,
      color: 'from-cyan-500 to-blue-600',
      path: '/flood-prediction',
      features: ['Weather Integration', 'Risk Assessment', 'Resource Planning', 'Emergency Protocols']
    },
    {
      id: 'health-analysis',
      name: 'AI-Powered Medical Analysis',
      description: 'Comprehensive medical report analysis and interpretation',
      icon: Heart,
      color: 'from-green-500 to-emerald-600',
      path: '/health-analysis',
      features: ['Lab Reports', 'Imaging Analysis', 'Cardiac Tests', 'Pulmonary Tests']
    },
    {
      id: 'patient-monitoring',
      name: 'Real-time Patient Monitoring',
      description: 'IoT-based patient monitoring with vital signs tracking',
      icon: Activity,
      color: 'from-purple-500 to-violet-600',
      path: '/patient-monitoring',
      features: ['Vital Signs', 'IoT Integration', 'Real-time Alerts', 'Historical Data']
    },
    {
      id: 'accident-detection',
      name: 'Accident Detection & Emergency Response',
      description: 'Automatic accident detection with instant emergency alerts',
      icon: AlertTriangle,
      color: 'from-red-500 to-pink-600',
      path: '/accident-detection',
      features: ['Auto Detection', 'GPS Location', 'Instant Alerts', 'Emergency Contacts']
    },
    {
      id: 'ambulance-navigation',
      name: 'Smart Ambulance Navigation',
      description: 'Intelligent ambulance routing and hospital selection',
      icon: Siren,
      color: 'from-orange-500 to-red-600',
      path: '/ambulance-navigation',
      features: ['Traffic Analysis', 'Hospital Availability', 'Route Optimization', 'ETA Predictions']
    },
    {
      id: 'additional-features',
      name: 'Additional Healthcare Features',
      description: 'Telemedicine, appointments, and additional healthcare services',
      icon: Settings,
      color: 'from-gray-500 to-slate-600',
      path: '/additional-features',
      features: ['Telemedicine', 'Appointments', 'Medical Records', 'Health Analytics']
    }
  ];

  const features = [
    {
      icon: Shield,
      title: 'Secure & Compliant',
      description: 'HIPAA compliant with enterprise-grade security'
    },
    {
      icon: Zap,
      title: 'Real-time Processing',
      description: 'Instant analysis and response capabilities'
    },
    {
      icon: Users,
      title: 'Multi-user Support',
      description: 'Support for patients, doctors, and administrators'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      description: 'Comprehensive health analytics and reporting'
    }
  ];

  // Simulate loading stats
  useEffect(() => {
    const timer = setTimeout(() => {
      setStats({
        totalPatients: 1247,
        activeAlerts: 3,
        ambulancesDeployed: 12,
        hospitalsConnected: 8
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Comprehensive Healthcare Platform
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              Integrating AI-powered medical analysis, flood prediction, real-time monitoring, 
              and emergency response systems for better healthcare outcomes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/dashboard"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <BarChart3 className="h-5 w-5" />
                <span>View Dashboard</span>
              </Link>
              <Link
                to="/health-analysis"
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Heart className="h-5 w-5" />
                <span>Analyze Reports</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                {stats.totalPatients.toLocaleString()}
              </div>
              <div className="text-gray-600">Total Patients</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-red-600 mb-2">
                {stats.activeAlerts}
              </div>
              <div className="text-gray-600">Active Alerts</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-orange-600 mb-2">
                {stats.ambulancesDeployed}
              </div>
              <div className="text-gray-600">Ambulances Deployed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-green-600 mb-2">
                {stats.hospitalsConnected}
              </div>
              <div className="text-gray-600">Hospitals Connected</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Modules Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Healthcare Modules
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform consists of six specialized modules designed to address 
              different aspects of healthcare delivery and emergency response.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {modules.map((module, index) => {
              const Icon = module.icon;
              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="module-card group"
                >
                  <div className={`w-12 h-12 bg-gradient-to-r ${module.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {module.name}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {module.description}
                  </p>
                  <div className="mb-6">
                    <div className="flex flex-wrap gap-2">
                      {module.features.map((feature, featureIndex) => (
                        <span
                          key={featureIndex}
                          className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                  <Link
                    to={module.path}
                    className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium group-hover:translate-x-1 transition-transform duration-200"
                  >
                    <span>Explore Module</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Built with healthcare professionals in mind, our platform offers 
              cutting-edge technology and user-friendly interfaces.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Transform Healthcare?
            </h2>
            <p className="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
              Join thousands of healthcare professionals who trust our platform 
              for their critical healthcare needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/dashboard"
                className="bg-white text-blue-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-blue-50 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <CheckCircle className="h-5 w-5" />
                <span>Get Started Now</span>
              </Link>
              <Link
                to="/additional-features"
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-blue-600 transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Settings className="h-5 w-5" />
                <span>Learn More</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
