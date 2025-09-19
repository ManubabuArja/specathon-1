## Notifications (Twilio)

To enable SMS and voice calls for critical alerts:

1. Install backend dependencies: `pip install -r requirements.txt`
2. Set environment variables before running the backend:

   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_FROM_NUMBER` (E.164 format)

If these variables are not set, the backend will log notifications instead of sending them.

# Comprehensive Healthcare Platform

A multi-module healthcare platform integrating AI-powered medical analysis, flood prediction, real-time monitoring, and emergency response systems.

## 🏥 Platform Modules

### 1. 🌊 Flood Prediction & Hospital Readiness
- Real-time flood risk assessment
- Hospital resource planning and allocation
- Emergency preparedness protocols
- Geographic risk mapping

### 2. 🧠 AI-Powered Medical Analysis
- **Laboratory Reports**: Blood tests, urine analysis, pathology reports
- **Imaging Reports**: X-ray, CT, MRI, Ultrasound analysis
- **Cardiac Reports**: ECG, Echocardiogram, stress tests
- **Pulmonary Reports**: Spirometry, sleep studies
- **Neurology Reports**: EEG, nerve conduction studies
- **General Reports**: Discharge summaries, surgery notes, prescriptions

### 3. 📊 Real-time Patient Monitoring
- IoT device integration
- Vital signs monitoring
- Alert systems for critical values
- Historical data analysis

### 4. 🚨 Accident Detection & Emergency Response
- Automatic accident detection
- Instant ambulance alerts
- GPS-based emergency location
- Emergency contact integration

### 5. 🚑 Smart Ambulance Navigation
- Real-time traffic analysis
- Hospital availability checking
- Optimal route calculation
- ETA predictions

### 6. 🏥 Additional Healthcare Features
- Telemedicine integration
- Appointment scheduling
- Medical records management
- Prescription tracking
- Health analytics dashboard

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 16+
- PostgreSQL (for patient data)
- Redis (for real-time features)

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd main_healthcare_platform

# Install Python dependencies
pip install -r requirements.txt

# Install Node.js dependencies
cd frontend
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run the platform
python main.py
```

## 📁 Project Structure

```
main_healthcare_platform/
├── modules/
│   ├── flood_prediction/          # Flood prediction module
│   ├── ai_health_analysis/        # Enhanced medical analysis
│   ├── patient_monitoring/        # Real-time monitoring
│   ├── accident_detection/        # Emergency response
│   ├── ambulance_navigation/      # Smart navigation
│   └── additional_features/       # Extra healthcare features
├── frontend/                      # Main React application
├── backend/                       # Core backend services
├── shared/                        # Shared utilities and components
└── docs/                         # Documentation
```

## 🔧 Configuration

Each module can be configured independently through environment variables or configuration files. See individual module README files for specific setup instructions.

## 📊 API Documentation

The platform provides a unified API with endpoints for each module. API documentation is available at `/docs` when running the platform.

## 🤝 Contributing

Please read our contributing guidelines and code of conduct before submitting pull requests.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

