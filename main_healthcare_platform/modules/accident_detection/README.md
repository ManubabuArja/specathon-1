# Accident Detection & Emergency Response System

## Overview

This module provides advanced accident detection capabilities with multiple detection methods and automatic emergency response. The system is designed to detect accidents in real-time using various sensors and automatically dispatch emergency services.

## Key Features

### 🚗 Speed-Based Detection (Primary Feature)
- **Sudden Speed Drop Detection**: Monitors for rapid speed reduction from high speeds (>80 km/h) to stop
- **10-Second Response Window**: Gives driver 10 seconds to respond before triggering emergency
- **Automatic Emergency Dispatch**: Sends location and accident details to emergency services

### 📱 Multiple Detection Methods
1. **Speed Drop Detection** - Your main idea implemented
2. **Phone Sensor Detection** - Uses phone accelerometer and gyroscope
3. **Impact Force Detection** - Traditional vehicle crash sensors
4. **Voice Stress Detection** - Analyzes voice patterns for stress/panic
5. **Heart Rate Monitoring** - Detects elevated heart rate patterns
6. **Panic Button** - Manual emergency trigger
7. **Airbag Deployment** - Vehicle safety system integration
8. **Rollover Detection** - Vehicle orientation sensors

### 🚨 Emergency Response Features
- **Automatic Location Sharing** - GPS coordinates sent to emergency services
- **Ambulance Dispatch** - Finds and dispatches nearest available ambulance
- **Emergency Contacts** - Notifies family and medical contacts
- **Real-time Status Updates** - Tracks emergency response progress
- **Countdown Timer** - 10-second window to cancel false alarms

## Technical Implementation

### Backend (FastAPI)
- **Location**: `main_healthcare_platform/modules/accident_detection/app.py`
- **Detection Algorithm**: Multi-factor confidence scoring system
- **API Endpoints**: RESTful API for frontend integration
- **Emergency Services**: Integration with ambulance dispatch system

### Frontend (React)
- **Location**: `main_healthcare_platform/frontend/src/pages/AccidentDetectionPage.jsx`
- **Real-time Monitoring**: Live speedometer and sensor data
- **Interactive UI**: Modern, responsive design with animations
- **Service Integration**: `accidentDetectionService.js` for API communication

## Detection Algorithm

### Confidence Scoring System
Each detection method contributes to an overall confidence score:

```python
# Speed-based detection (your main idea)
if (previous_speed > 80 km/h and speed_drop > 30 km/h):
    confidence_score += 0.5
    detection_methods.append("sudden_speed_drop")

# Phone sensor detection
if phone_acceleration > 15.0 G-force:
    confidence_score += 0.3
    detection_methods.append("phone_sensors")

# No movement after impact
if no_movement_duration > 30 seconds:
    confidence_score += 0.4
    detection_methods.append("no_movement")

# Panic button (highest priority)
if panic_button_pressed:
    confidence_score += 0.8
    detection_methods.append("panic_button")
```

### Accident Severity Classification
- **Minor**: Low impact, minimal injuries
- **Moderate**: Moderate impact, some injuries
- **Severe**: High impact, serious injuries
- **Critical**: Life-threatening situation

## API Endpoints

### Core Detection
- `POST /detect-accident` - Main accident detection endpoint
- `POST /simulate-speed-accident` - Test speed-based detection
- `POST /panic-button` - Manual emergency trigger
- `POST /monitor-driving` - Real-time monitoring

### Emergency Management
- `GET /ambulances` - Get available ambulances
- `GET /emergency-contacts` - Get emergency contact list
- `GET /accidents` - Get accident history
- `POST /accidents/{id}/update-status` - Update accident status

## Usage Instructions

### 1. Starting the System
```bash
# Start the backend
cd main_healthcare_platform
python -m modules.accident_detection.app

# Start the frontend
cd frontend
npm start
```

### 2. Using the Interface
1. **Start Monitoring**: Click "Start Monitoring" to begin real-time detection
2. **Panic Button**: Use the red panic button for immediate emergency response
3. **Speed Monitoring**: Watch the speedometer for real-time speed tracking
4. **Safety Score**: Monitor your safety score (0-100)

### 3. Emergency Response Flow
1. **Detection**: System detects accident using multiple methods
2. **Countdown**: 10-second window to cancel false alarm
3. **Emergency Dispatch**: Automatic ambulance dispatch if not cancelled
4. **Contact Notification**: Emergency contacts are notified
5. **Status Tracking**: Real-time updates on emergency response

## Configuration

### Detection Thresholds
```python
ACCIDENT_THRESHOLDS = {
    "sudden_speed_drop": 30.0,  # km/h drop in 2 seconds
    "high_speed_threshold": 80.0,  # km/h
    "response_time_limit": 10,  # seconds
    "phone_movement_threshold": 15.0,  # G-force
    "no_movement_duration": 30,  # seconds
    "voice_detection_threshold": 0.3,  # voice stress level
    "heart_rate_spike": 120,  # BPM threshold
}
```

### Emergency Contacts
Configure emergency contacts in the system:
- Emergency Services (911)
- Family Contacts
- Medical Contacts
- Hospital Emergency

## Safety Features

### False Alarm Prevention
- **10-Second Response Window**: Driver can cancel emergency
- **Confidence Scoring**: Multiple factors must align
- **Manual Override**: Panic button for immediate response
- **Location Verification**: GPS coordinates for accuracy

### Privacy & Security
- **Local Processing**: Sensitive data processed locally when possible
- **Encrypted Communication**: Secure API communication
- **Data Retention**: Configurable data retention policies
- **User Consent**: Clear consent for location and sensor access

## Integration Points

### Vehicle Systems
- OBD-II port for vehicle data
- CAN bus integration for sensor data
- Airbag deployment detection
- Rollover sensor integration

### Mobile Devices
- GPS location services
- Accelerometer and gyroscope
- Microphone for voice analysis
- Heart rate monitoring (if available)

### Emergency Services
- 911 emergency dispatch
- Ambulance service APIs
- Hospital emergency departments
- Emergency contact databases

## Future Enhancements

### Planned Features
1. **Machine Learning**: AI-powered accident prediction
2. **Weather Integration**: Weather-based risk assessment
3. **Traffic Data**: Real-time traffic condition analysis
4. **Medical History**: Integration with medical records
5. **Insurance Integration**: Automatic insurance claim filing

### Advanced Detection
1. **Predictive Analytics**: Pre-accident risk assessment
2. **Behavioral Analysis**: Driver behavior pattern recognition
3. **Environmental Factors**: Road condition and weather analysis
4. **Vehicle Health**: Integration with vehicle diagnostic systems

## Troubleshooting

### Common Issues
1. **Location Access Denied**: Enable GPS permissions
2. **API Connection Failed**: Check network connectivity
3. **False Alarms**: Adjust detection thresholds
4. **Emergency Response Delayed**: Check emergency contact configuration

### Debug Mode
Enable debug logging for troubleshooting:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

## Support

For technical support or feature requests:
- **Documentation**: Check this README and code comments
- **Issues**: Report bugs via GitHub issues
- **Emergency**: Use panic button for immediate assistance

## License

This module is part of the Main Healthcare Platform and follows the same licensing terms.

---

**⚠️ Important Safety Notice**: This system is designed to assist in emergency situations but should not replace proper driving safety practices. Always drive responsibly and follow traffic laws.


