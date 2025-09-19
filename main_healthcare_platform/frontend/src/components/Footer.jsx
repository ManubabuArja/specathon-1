import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Phone, MapPin, Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    modules: [
      { name: 'Flood Prediction', path: '/flood-prediction' },
      { name: 'Health Analysis', path: '/health-analysis' },
      { name: 'Patient Monitoring', path: '/patient-monitoring' },
      { name: 'Accident Detection', path: '/accident-detection' },
      { name: 'Ambulance Navigation', path: '/ambulance-navigation' },
      { name: 'Additional Features', path: '/additional-features' }
    ],
    support: [
      { name: 'Documentation', path: '/docs' },
      { name: 'API Reference', path: '/api-docs' },
      { name: 'Help Center', path: '/help' },
      { name: 'Contact Support', path: '/contact' },
      { name: 'Status Page', path: '/status' }
    ],
    company: [
      { name: 'About Us', path: '/about' },
      { name: 'Privacy Policy', path: '/privacy' },
      { name: 'Terms of Service', path: '/terms' },
      { name: 'Security', path: '/security' },
      { name: 'Careers', path: '/careers' }
    ]
  };

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">H</span>
              </div>
              <span className="text-xl font-bold">HealthCare Platform</span>
            </div>
            <p className="text-gray-400 mb-6 max-w-sm">
              A comprehensive healthcare platform integrating AI-powered medical analysis, 
              flood prediction, real-time monitoring, and emergency response systems.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Github className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Modules */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Modules</h3>
            <ul className="space-y-2">
              {footerLinks.modules.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Company</h3>
            <ul className="space-y-2">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link 
                    to={link.path}
                    className="text-gray-400 hover:text-white transition-colors duration-200"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contact Information */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-3">
              <Mail className="h-5 w-5 text-blue-400" />
              <div>
                <p className="text-sm text-gray-400">Email</p>
                <p className="text-white">support@healthcare-platform.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Phone className="h-5 w-5 text-green-400" />
              <div>
                <p className="text-sm text-gray-400">Phone</p>
                <p className="text-white">+1 (555) 123-4567</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <MapPin className="h-5 w-5 text-red-400" />
              <div>
                <p className="text-sm text-gray-400">Address</p>
                <p className="text-white">123 Healthcare St, Medical City, MC 12345</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 text-gray-400">
            <Heart className="h-4 w-4 text-red-500" />
            <span>Made with care for healthcare professionals</span>
          </div>
          <div className="text-gray-400 text-sm mt-4 md:mt-0">
            © {currentYear} HealthCare Platform. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;





