import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';

// Pages
import HomePage from './pages/HomePage';
import FloodPredictionPage from './pages/FloodPredictionPage';
import HealthAnalysisPage from './pages/HealthAnalysisPage';
import PatientMonitoringPage from './pages/PatientMonitoringPage';
import Login from './pages/Login';
import RequireAuth from './components/RequireAuth';
import AccidentDetectionPage from './pages/AccidentDetectionPage';
import VehicleRegistrationPage from './pages/VehicleRegistrationPage';
import AmbulanceNavigationPage from './pages/AmbulanceNavigationPage';
import AdditionalFeaturesPage from './pages/AdditionalFeaturesPage';
import DashboardPage from './pages/DashboardPage';
import MobileAppPage from './pages/MobileAppPage';
import MobileDownloadPage from './pages/MobileDownloadPage';

// Styles
import './index.css';

const pageVariants = {
  initial: {
    opacity: 0,
    y: 20
  },
  in: {
    opacity: 1,
    y: 0
  },
  out: {
    opacity: 0,
    y: -20
  }
};

const pageTransition = {
  type: 'tween',
  ease: 'anticipate',
  duration: 0.5
};

function App() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Toaster position="top-right" />
      
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      
      <main className="min-h-screen">
        <AnimatePresence mode="wait">
          <Routes>
            <Route 
              path="/" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <HomePage />
                </motion.div>
              } 
            />
            <Route 
              path="/dashboard" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <DashboardPage />
                </motion.div>
              } 
            />
            <Route 
              path="/flood-prediction" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <FloodPredictionPage />
                </motion.div>
              } 
            />
            <Route 
              path="/health-analysis" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <HealthAnalysisPage />
                </motion.div>
              } 
            />
            <Route 
              path="/patient-monitoring" 
              element={
                <RequireAuth>
                  <motion.div
                    initial="initial"
                    animate="in"
                    exit="out"
                    variants={pageVariants}
                    transition={pageTransition}
                  >
                    <PatientMonitoringPage />
                  </motion.div>
                </RequireAuth>
              } 
            />
            <Route 
              path="/login" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <Login />
                </motion.div>
              }
            />
            <Route 
              path="/accident-detection" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <AccidentDetectionPage />
                </motion.div>
              } 
            />
            <Route 
              path="/vehicle-registration" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <VehicleRegistrationPage />
                </motion.div>
              } 
            />
            <Route 
              path="/ambulance-navigation" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <AmbulanceNavigationPage />
                </motion.div>
              } 
            />
            <Route 
              path="/additional-features" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <AdditionalFeaturesPage />
                </motion.div>
              } 
            />
            <Route 
              path="/mobile-app" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <MobileAppPage />
                </motion.div>
              } 
            />
            <Route 
              path="/mobile-download" 
              element={
                <motion.div
                  initial="initial"
                  animate="in"
                  exit="out"
                  variants={pageVariants}
                  transition={pageTransition}
                >
                  <MobileDownloadPage />
                </motion.div>
              } 
            />
          </Routes>
        </AnimatePresence>
      </main>
      
      <Footer />
    </div>
  );
}

export default App;
