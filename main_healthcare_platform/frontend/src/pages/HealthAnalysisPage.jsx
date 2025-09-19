import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, 
  FileText, 
  Heart, 
  Activity, 
  Brain, 
  Eye,
  CheckCircle,
  AlertTriangle,
  Clock,
  Download
} from 'lucide-react';

const HealthAnalysisPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const reportCategories = [
    { id: 'all', name: 'All Reports', icon: FileText, color: 'bg-gray-500' },
    { id: 'laboratory', name: 'Laboratory', icon: Activity, color: 'bg-blue-500' },
    { id: 'imaging', name: 'Imaging', icon: Eye, color: 'bg-green-500' },
    { id: 'cardiac', name: 'Cardiac', icon: Heart, color: 'bg-red-500' },
    { id: 'neurology', name: 'Neurology', icon: Brain, color: 'bg-purple-500' }
  ];

  const mockAnalysisResult = {
    reportCategory: {
      category: 'laboratory',
      subcategory: 'blood_tests',
      confidence: 0.95,
      report_type: 'laboratory_blood_tests'
    },
    labResults: [
      {
        test_name: 'Hemoglobin',
        value: 14.2,
        unit: 'g/dL',
        normal_range: '12-16',
        status: 'normal',
        interpretation: 'Value: 14.2 g/dL - Within normal range'
      },
      {
        test_name: 'White Blood Cells',
        value: 8.5,
        unit: 'K/uL',
        normal_range: '4.5-11.0',
        status: 'normal',
        interpretation: 'Value: 8.5 K/uL - Within normal range'
      },
      {
        test_name: 'Glucose',
        value: 95,
        unit: 'mg/dL',
        normal_range: '70-100',
        status: 'normal',
        interpretation: 'Value: 95 mg/dL - Within normal range'
      }
    ],
    recommendations: [
      'Continue current treatment plan',
      'Schedule follow-up in 3 months',
      'Maintain healthy lifestyle habits'
    ],
    summary: 'Laboratory results show normal values across all tested parameters. No immediate concerns identified.',
    doctor_notes: 'Patient shows stable blood chemistry with all values within normal ranges. Continue monitoring as planned.',
    patient_summary: 'Your blood test results are all within normal ranges. Keep up the good work with your current health routine!'
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setAnalysisResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    
    setIsAnalyzing(true);
    
    // Simulate analysis delay
    setTimeout(() => {
      setAnalysisResult(mockAnalysisResult);
      setIsAnalyzing(false);
    }, 3000);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      setAnalysisResult(null);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Health Analysis</h1>
          <p className="text-gray-600">Upload and analyze medical reports with AI-powered interpretation</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Upload Report</h2>
              
              {/* File Upload Area */}
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors duration-200"
              >
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Drag and drop your medical report here</p>
                <p className="text-sm text-gray-500 mb-4">or</p>
                <input
                  type="file"
                  onChange={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png,.dcm"
                  className="hidden"
                  id="file-upload"
                />
                <label
                  htmlFor="file-upload"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors duration-200"
                >
                  Choose File
                </label>
              </div>

              {selectedFile && (
                <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    <span className="text-sm font-medium text-green-800">{selectedFile.name}</span>
                  </div>
                  <p className="text-xs text-green-600 mt-1">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}

              {/* Analysis Options */}
              <div className="mt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Report Categories</h3>
                <div className="space-y-2">
                  {reportCategories.map((category) => {
                    const Icon = category.icon;
                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors duration-200 ${
                          selectedCategory === category.id
                            ? 'bg-blue-100 text-blue-700'
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        <div className={`p-2 ${category.color} rounded-lg`}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <span className="text-sm font-medium">{category.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Analyze Button */}
              <button
                onClick={handleAnalyze}
                disabled={!selectedFile || isAnalyzing}
                className={`w-full mt-6 py-3 px-4 rounded-lg font-medium transition-colors duration-200 ${
                  selectedFile && !isAnalyzing
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isAnalyzing ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Analyzing...</span>
                  </div>
                ) : (
                  'Analyze Report'
                )}
              </button>
            </div>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            {analysisResult ? (
              <div className="space-y-6">
                {/* Analysis Summary */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">Analysis Results</h2>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="text-sm text-green-600 font-medium">Analysis Complete</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {Math.round(analysisResult.reportCategory.confidence * 100)}%
                      </div>
                      <div className="text-sm text-blue-600">Confidence</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {analysisResult.labResults.length}
                      </div>
                      <div className="text-sm text-green-600">Tests Analyzed</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {analysisResult.labResults.filter(r => r.status === 'normal').length}
                      </div>
                      <div className="text-sm text-purple-600">Normal Results</div>
                    </div>
                  </div>

                  <div className="text-sm text-gray-600">
                    <strong>Report Type:</strong> {analysisResult.reportCategory.report_type.replace('_', ' ').toUpperCase()}
                  </div>
                </div>

                {/* Lab Results */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Laboratory Results</h3>
                  <div className="space-y-4">
                    {analysisResult.labResults.map((result, index) => (
                      <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h4 className="font-medium text-gray-900">{result.test_name}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              result.status === 'normal' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {result.status.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{result.interpretation}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-semibold text-gray-900">
                            {result.value} {result.unit}
                          </div>
                          <div className="text-sm text-gray-500">
                            Range: {result.normal_range}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h3>
                  <ul className="space-y-2">
                    {analysisResult.recommendations.map((recommendation, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{recommendation}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Doctor and Patient Views */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Doctor's View</h3>
                    <p className="text-sm text-gray-700">{analysisResult.doctor_notes}</p>
                  </div>
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Patient Summary</h3>
                    <p className="text-sm text-gray-700">{analysisResult.patient_summary}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-4">
                  <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200">
                    <Download className="h-4 w-4" />
                    <span>Download Report</span>
                  </button>
                  <button className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors duration-200">
                    <FileText className="h-4 w-4" />
                    <span>Save to Records</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Analysis Yet</h3>
                <p className="text-gray-600">Upload a medical report to get started with AI-powered analysis</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HealthAnalysisPage;





