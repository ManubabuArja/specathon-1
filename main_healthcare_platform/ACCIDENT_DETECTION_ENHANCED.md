# Enhanced Accident Detection System

## Overview
The Enhanced Accident Detection System is a comprehensive safety solution that automatically detects accidents using multiple sensors and immediately notifies family members and emergency services. The system includes phone number registration, family notification management, and a mobile app interface for real-time tracking.

## Features

### 🚗 Accident Detection
- **Speed-based Detection**: Monitors sudden speed drops (main detection method)
- **Phone Sensor Integration**: Uses phone accelerometer and gyroscope data
- **Impact Force Detection**: Detects high G-force impacts
- **Voice Stress Analysis**: Monitors voice stress levels during driving
- **Heart Rate Monitoring**: Tracks heart rate spikes
- **Panic Button**: Manual emergency trigger
- **No Movement Detection**: Identifies when vehicle stops unexpectedly

### 📱 Family Notification System
- **Phone Number Registration**: Easy setup for family members
- **Relationship Tracking**: Categorizes contacts (spouse, parent, child, etc.)
- **SMS Notifications**: Instant alerts to family members
- **Location Sharing**: Real-time location updates
- **Safety Checks**: Periodic safety confirmations

### 🏥 Emergency Response
- **Automatic Ambulance Dispatch**: Finds nearest available ambulance
- **Emergency Services Integration**: Contacts 911 and hospital emergency
- **Real-time Location Sharing**: Sends precise accident location
- **Severity Assessment**: Categorizes accident severity (minor, moderate, severe, critical)

## System Architecture

### Backend (FastAPI)
- **Accident Detection Module**: `/api/accident/`
- **Family Notification System**: `/api/accident/family-notifications/`
- **Mobile App Interface**: `/api/accident/mobile/`
- **Vehicle Registration**: `/api/accident/vehicles/`
- **Emergency Contacts**: `/api/accident/emergency-contacts/`

### Frontend (React)
- **Main Dashboard**: Accident detection interface
- **Family Setup Modal**: Phone number and contact management
- **Mobile App Interface**: Mobile-friendly tracking interface
- **Real-time Monitoring**: GPS-based speed and location tracking

## API Endpoints

### Accident Detection
```
POST /api/accident/detect-accident
POST /api/accident/simulate-speed-accident
POST /api/accident/panic-button
POST /api/accident/monitor-driving
```

### Family Notifications
```
POST /api/accident/family-notifications/setup
GET /api/accident/family-notifications/{user_id}
POST /api/accident/family-notifications/{user_id}/send-alert
POST /api/accident/family-notifications/{user_id}/send-location
POST /api/accident/family-notifications/{user_id}/send-safety-check
```

### Mobile App
```
POST /api/accident/mobile/setup-phone-tracking
GET /api/accident/mobile/tracking-status/{tracking_id}
POST /api/accident/mobile/emergency-trigger
```

### Vehicle Registration
```
POST /api/accident/register-vehicle
GET /api/accident/vehicles
GET /api/accident/vehicles/{registration_id}
```

## Setup Instructions

### 1. Backend Setup
```bash
cd main_healthcare_platform
pip install -r requirements.txt
python main.py
```

### 2. Frontend Setup
```bash
cd main_healthcare_platform/frontend
npm install
npm start
```

### 3. Family Setup
1. Click "Setup Family" button on the main dashboard
2. Enter your personal information (name, phone, email)
3. Add family members with their phone numbers and relationships
4. Complete the setup process

### 4. Mobile App
1. Navigate to `/mobile-app` route
2. Click "Install App" to set up mobile tracking
3. Use the mobile interface for real-time tracking

## Usage Guide

### Setting Up Family Notifications

1. **Access Family Setup**:
   - Click "Setup Family" button on the main dashboard
   - Or click "Add Family Members" in the Family Members section

2. **Enter Your Information**:
   - Full Name
   - Phone Number (with country code)
   - Email (optional)

3. **Add Family Members**:
   - Name of family member
   - Phone number
   - Relationship (spouse, parent, child, etc.)
   - Mark as primary contact if needed

4. **Complete Setup**:
   - Review all information
   - Click "Complete Setup"
   - Family members will be ready to receive notifications

### Using Mobile App

1. **Install Mobile App**:
   - Navigate to `/mobile-app`
   - Click "Install App" button
   - App will be ready for offline use

2. **Start Tracking**:
   - Click "Start Tracking" button
   - Allow location permissions
   - System will begin monitoring speed and location

3. **Emergency Features**:
   - "Emergency" button for manual emergency trigger
   - "Send Location" button for location updates
   - Automatic accident detection

### Accident Detection Flow

1. **Detection Triggers**:
   - Sudden speed drop (main method)
   - High impact force
   - Phone sensor movement
   - Voice stress detection
   - Heart rate spike
   - Panic button press

2. **Emergency Response**:
   - Accident is automatically detected
   - Location is determined and shared
   - Family members receive SMS alerts
   - Emergency services are contacted
   - Ambulance is dispatched if available

3. **Family Notifications**:
   - SMS sent to all family members
   - Includes accident location and severity
   - Ambulance dispatch information
   - Emergency contact numbers

## SMS Notification Examples

### Accident Alert
```
🚨 EMERGENCY ALERT - John 🚨

ACCIDENT DETECTED for your family member!

📍 Location: 123 Main St, City, State
🕐 Time: 2024-01-15 14:30:25
⚠️ Severity: MODERATE
🚑 Ambulance: Dispatched

Emergency services have been notified.
Please contact them immediately if needed.

Reply HELP for more information.
```

### Location Update
```
📍 Location Update - John

Your family member is currently at:
123 Main St, City, State

Speed: 65 km/h
Status: Driving

This is an automated safety update.
```

### Safety Check
```
✅ Safety Check - John

Your family member is safe and driving normally.

This is an automated safety check.
Reply STATUS for current location.
```

## Configuration

### Accident Detection Thresholds
```python
ACCIDENT_THRESHOLDS = {
    "impact_force": 5.0,  # G-force
    "speed_change": 20.0,  # km/h
    "sudden_speed_drop": 30.0,  # km/h drop in 2 seconds
    "high_speed_threshold": 80.0,  # km/h
    "phone_movement_threshold": 15.0,  # G-force for phone sensors
    "no_movement_duration": 30,  # seconds of no movement after impact
    "voice_detection_threshold": 0.3,  # voice stress level
    "heart_rate_spike": 120,  # BPM threshold
}
```

### SMS Service Configuration
- Currently uses mock SMS service
- In production, integrate with Twilio, AWS SNS, or similar
- Update `SMSService` class in `app.py`

## Security Features

- **Data Privacy**: All location data is encrypted
- **Secure Communication**: HTTPS for all API calls
- **Access Control**: User authentication required
- **Data Retention**: Configurable data retention policies

## Troubleshooting

### Common Issues

1. **404 Error on API Calls**:
   - Ensure backend is running on port 8000
   - Check API endpoint URLs in frontend service

2. **GPS Not Working**:
   - Enable location permissions in browser
   - Check if device supports GPS
   - Ensure HTTPS is used (required for GPS)

3. **SMS Not Sending**:
   - Check SMS service configuration
   - Verify phone number format
   - Check service provider limits

4. **Family Setup Failing**:
   - Ensure all required fields are filled
   - Check phone number format
   - Verify API connectivity

### Debug Mode
Enable debug mode by setting environment variable:
```bash
export DEBUG=true
```

## Future Enhancements

- **Machine Learning**: Improved accident detection using ML models
- **IoT Integration**: Connect with vehicle sensors
- **Wearable Integration**: Heart rate and stress monitoring
- **Voice Commands**: Hands-free emergency activation
- **Multi-language Support**: Internationalization
- **Offline Mode**: Work without internet connection
- **Push Notifications**: Real-time app notifications

## Support

For technical support or questions:
- Check the troubleshooting section
- Review API documentation at `/docs`
- Contact system administrator

## License

This project is part of the Comprehensive Healthcare Platform and follows the same licensing terms.

