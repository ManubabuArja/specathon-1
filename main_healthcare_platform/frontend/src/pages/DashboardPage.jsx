import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Activity, 
  Heart, 
  AlertTriangle, 
  Siren, 
  BarChart3, 
  Users,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle
} from 'lucide-react';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState({
    totalPatients: 0,
    activeAlerts: 0,
    ambulancesDeployed: 0,
    hospitalsConnected: 0,
    recentActivities: [],
    systemStatus: 'operational'
  });

  const modules = [
    {
      name: 'Flood Prediction',
      path: '/flood-prediction',
      icon: Activity,
      color: 'bg-cyan-500',
      status: 'operational',
      lastUpdate: '2 minutes ago'
    },
    {
      name: 'Health Analysis',
      path: '/health-analysis',
      icon: Heart,
      color: 'bg-green-500',
      status: 'operational',
      lastUpdate: '1 minute ago'
    },
    {
      name: 'Patient Monitoring',
      path: '/patient-monitoring',
      icon: BarChart3,
      color: 'bg-purple-500',
      status: 'operational',
      lastUpdate: '30 seconds ago'
    },
    {
      name: 'Accident Detection',
      path: '/accident-detection',
      icon: AlertTriangle,
      color: 'bg-red-500',
      status: 'operational',
      lastUpdate: '1 minute ago'
    },
    {
      name: 'Ambulance Navigation',
      path: '/ambulance-navigation',
      icon: Siren,
      color: 'bg-orange-500',
      status: 'operational',
      lastUpdate: '45 seconds ago'
    },
    {
      name: 'Additional Features',
      path: '/additional-features',
      icon: Users,
      color: 'bg-gray-500',
      status: 'operational',
      lastUpdate: '2 minutes ago'
    }
  ];

  const recentActivities = [
    {
      id: 1,
      type: 'alert',
      message: 'Critical patient alert in Room 204',
      time: '2 minutes ago',
      icon: AlertTriangle,
      color: 'text-red-500'
    },
    {
      id: 2,
      type: 'ambulance',
      message: 'Ambulance AMB001 dispatched to accident scene',
      time: '5 minutes ago',
      icon: Siren,
      color: 'text-orange-500'
    },
    {
      id: 3,
      type: 'analysis',
      message: 'Medical report analysis completed for Patient #1234',
      time: '8 minutes ago',
      icon: Heart,
      color: 'text-green-500'
    },
    {
      id: 4,
      type: 'flood',
      message: 'Flood risk assessment updated for downtown area',
      time: '12 minutes ago',
      icon: Activity,
      color: 'text-cyan-500'
    }
  ];

  useEffect(() => {
    // Simulate loading dashboard data
    const timer = setTimeout(() => {
      setDashboardData({
        totalPatients: 1247,
        activeAlerts: 3,
        ambulancesDeployed: 12,
        hospitalsConnected: 8,
        recentActivities: recentActivities,
        systemStatus: 'operational'
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Overview of all healthcare platform modules and activities</p>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Patients</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardData.totalPatients.toLocaleString()}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardData.activeAlerts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Siren className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Ambulances Deployed</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardData.ambulancesDeployed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Hospitals Connected</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardData.hospitalsConnected}</p>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Modules Status */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Module Status</h2>
                <p className="text-gray-600">Real-time status of all platform modules</p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {modules.map((module, index) => {
                    const Icon = module.icon;
                    return (
                      <Link
                        key={module.name}
                        to={module.path}
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 ${module.color} rounded-lg`}>
                            <Icon className="h-5 w-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900">{module.name}</h3>
                            <div className="flex items-center space-x-2 mt-1">
                              <div className="flex items-center space-x-1">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm text-gray-600 capitalize">{module.status}</span>
                              </div>
                              <span className="text-sm text-gray-500">•</span>
                              <span className="text-sm text-gray-500">{module.lastUpdate}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-lg shadow">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-900">Recent Activities</h2>
                <p className="text-gray-600">Latest platform activities and alerts</p>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {recentActivities.map((activity) => {
                    const Icon = activity.icon;
                    return (
                      <div key={activity.id} className="flex items-start space-x-3">
                        <div className={`p-2 bg-gray-100 rounded-lg`}>
                          <Icon className={`h-4 w-4 ${activity.color}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-900">{activity.message}</p>
                          <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <Link
                    to="/patient-monitoring"
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    View all activities →
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8"
        >
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
              <p className="text-gray-600">Common tasks and emergency actions</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Link
                  to="/health-analysis"
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-center"
                >
                  <Heart className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="font-medium text-gray-900">Analyze Report</p>
                </Link>
                <Link
                  to="/accident-detection"
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-center"
                >
                  <AlertTriangle className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="font-medium text-gray-900">Emergency Alert</p>
                </Link>
                <Link
                  to="/ambulance-navigation"
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-center"
                >
                  <Siren className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="font-medium text-gray-900">Dispatch Ambulance</p>
                </Link>
                <Link
                  to="/flood-prediction"
                  className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200 text-center"
                >
                  <Activity className="h-8 w-8 text-cyan-600 mx-auto mb-2" />
                  <p className="font-medium text-gray-900">Check Flood Risk</p>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;
