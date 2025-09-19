"""
Accident Detection & Emergency Response Module
Automatic accident detection with instant ambulance alerts and GPS-based emergency location
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import asyncio
import json
from datetime import datetime, timedelta
import uuid
import random
from enum import Enum
import requests
from geopy.geocoders import Nominatim
from geopy.distance import geodesic

# Initialize FastAPI app
accident_app = FastAPI(
    title="Accident Detection & Emergency Response",
    description="Automatic accident detection with instant ambulance alerts and GPS-based emergency location",
    version="1.0.0"
)

# Enums
class AccidentSeverity(str, Enum):
    MINOR = "minor"
    MODERATE = "moderate"
    SEVERE = "severe"
    CRITICAL = "critical"

class EmergencyStatus(str, Enum):
    DETECTED = "detected"
    ALERT_SENT = "alert_sent"
    AMBULANCE_DISPATCHED = "ambulance_dispatched"
    AMBULANCE_ARRIVED = "ambulance_arrived"
    PATIENT_TRANSPORTED = "patient_transported"
    RESOLVED = "resolved"

# Data models
class Location(BaseModel):
    latitude: float
    longitude: float
    address: Optional[str] = None
    accuracy: float  # in meters

class Accident(BaseModel):
    accident_id: str
    location: Location
    severity: AccidentSeverity
    detection_time: datetime
    description: str
    vehicle_count: int
    injured_count: int
    fatalities: int
    status: EmergencyStatus
    confidence_score: float  # 0.0 to 1.0
    sensor_data: Dict[str, Any]

class EmergencyContact(BaseModel):
    contact_id: str
    name: str
    phone: str
    email: str
    relationship: str
    is_primary: bool

class VehicleRegistration(BaseModel):
    registration_id: str
    vehicle_number: str
    owner_name: str
    owner_phone: str
    owner_email: str
    vehicle_type: str  # car, bike, truck, etc.
    make: str
    model: str
    year: int
    emergency_contacts: List[EmergencyContact]
    is_active: bool = True
    created_at: datetime
    last_updated: datetime

class MonitoringSession(BaseModel):
    session_id: str
    vehicle_registration_id: str
    phone_number: str
    start_time: datetime
    end_time: Optional[datetime] = None
    is_active: bool = True
    current_location: Optional[Location] = None
    current_speed: float = 0.0
    monitoring_url: str

class Ambulance(BaseModel):
    ambulance_id: str
    driver_name: str
    driver_phone: str
    current_location: Location
    is_available: bool
    equipment: List[str]
    capacity: int
    eta_minutes: Optional[int] = None

class EmergencyAlert(BaseModel):
    alert_id: str
    accident_id: str
    timestamp: datetime
    recipients: List[str]  # phone numbers or emails
    message: str
    priority: str
    is_sent: bool = False

# Mock data for demonstration
AMBULANCES = [
    {
        "ambulance_id": "AMB001",
        "driver_name": "John Smith",
        "driver_phone": "+1-555-0101",
        "current_location": {"latitude": 40.7128, "longitude": -74.0060, "accuracy": 10.0},
        "is_available": True,
        "equipment": ["stretcher", "defibrillator", "oxygen", "first_aid"],
        "capacity": 2
    },
    {
        "ambulance_id": "AMB002",
        "driver_name": "Sarah Johnson",
        "driver_phone": "+1-555-0102",
        "current_location": {"latitude": 40.7589, "longitude": -73.9851, "accuracy": 15.0},
        "is_available": True,
        "equipment": ["stretcher", "defibrillator", "oxygen", "first_aid", "ventilator"],
        "capacity": 1
    },
    {
        "ambulance_id": "AMB003",
        "driver_name": "Mike Davis",
        "driver_phone": "+1-555-0103",
        "current_location": {"latitude": 40.7505, "longitude": -73.9934, "accuracy": 8.0},
        "is_available": False,
        "equipment": ["stretcher", "defibrillator", "oxygen"],
        "capacity": 2
    }
]

# In-memory storage
accidents: Dict[str, Accident] = {}
emergency_alerts: List[EmergencyAlert] = []
ambulances = {amb["ambulance_id"]: Ambulance(**amb) for amb in AMBULANCES}
vehicle_registrations: Dict[str, VehicleRegistration] = {}
monitoring_sessions: Dict[str, MonitoringSession] = {}
emergency_contacts: Dict[str, EmergencyContact] = {}
family_notifications: Dict[str, dict] = {}

# Enhanced SMS Service with better notification management
class SMSService:
    @staticmethod
    async def send_sms(phone_number: str, message: str) -> bool:
        """Send SMS message (mock implementation)"""
        # In production, integrate with Twilio, AWS SNS, or similar service
        print(f"📱 SMS to {phone_number}: {message}")
        return True
    
    @staticmethod
    async def send_monitoring_link(phone_number: str, vehicle_number: str, monitoring_url: str) -> bool:
        """Send monitoring link via SMS"""
        message = f"""
🚗 Accident Detection System

Vehicle: {vehicle_number}
Monitoring Link: {monitoring_url}

Click the link to start real-time monitoring.
Your location and speed will be tracked for accident detection.

Reply STOP to disable monitoring.
        """
        return await SMSService.send_sms(phone_number, message)
    
    @staticmethod
    async def send_accident_alert(phone_number: str, contact_name: str, accident_data: dict) -> bool:
        """Send accident alert to family member"""
        message = f"""
🚨 EMERGENCY ALERT - {contact_name} 🚨

ACCIDENT DETECTED for your family member!

📍 Location: {accident_data.get('address', 'Unknown')}
🕐 Time: {accident_data.get('detection_time', 'Unknown')}
⚠️ Severity: {accident_data.get('severity', 'Unknown').upper()}
🚑 Ambulance: {'Dispatched' if accident_data.get('ambulance_info') else 'Not Available'}

Emergency services have been notified.
Please contact them immediately if needed.

Reply HELP for more information.
        """
        return await SMSService.send_sms(phone_number, message)
    
    @staticmethod
    async def send_location_update(phone_number: str, contact_name: str, location_data: dict) -> bool:
        """Send location update to family member"""
        message = f"""
📍 Location Update - {contact_name}

Your family member is currently at:
{location_data.get('address', 'Unknown location')}

Speed: {location_data.get('speed', 0)} km/h
Status: {'Driving' if location_data.get('speed', 0) > 5 else 'Stopped'}

This is an automated safety update.
        """
        return await SMSService.send_sms(phone_number, message)
    
    @staticmethod
    async def send_safety_check(phone_number: str, contact_name: str) -> bool:
        """Send safety check message"""
        message = f"""
✅ Safety Check - {contact_name}

Your family member is safe and driving normally.

This is an automated safety check.
Reply STATUS for current location.
        """
        return await SMSService.send_sms(phone_number, message)

# Accident detection thresholds
ACCIDENT_THRESHOLDS = {
    "impact_force": 5.0,  # G-force
    "speed_change": 20.0,  # km/h
    "airbag_deployment": True,
    "rollover_detected": True,
    "crash_sensor": True,
    "sudden_speed_drop": 30.0,  # km/h drop in 2 seconds
    "high_speed_threshold": 80.0,  # km/h
    "response_time_limit": 10,  # seconds
    "phone_movement_threshold": 15.0,  # G-force for phone sensors
    "no_movement_duration": 30,  # seconds of no movement after impact
    "voice_detection_threshold": 0.3,  # voice stress level
    "heart_rate_spike": 120,  # BPM threshold
    "panic_button_pressed": True
}

def detect_accident_from_sensor_data(sensor_data: Dict[str, Any]) -> Optional[Accident]:
    """Detect accident based on sensor data with multiple detection methods"""
    confidence_score = 0.0
    severity = AccidentSeverity.MINOR
    detection_methods = []
    
    # 1. Traditional vehicle sensors
    impact_force = sensor_data.get("impact_force", 0)
    if impact_force > ACCIDENT_THRESHOLDS["impact_force"]:
        confidence_score += 0.4
        detection_methods.append("impact_force")
        if impact_force > 10:
            severity = AccidentSeverity.CRITICAL
        elif impact_force > 7:
            severity = AccidentSeverity.SEVERE
        elif impact_force > 5:
            severity = AccidentSeverity.MODERATE
    
    # 2. Speed-based detection (your main idea)
    current_speed = sensor_data.get("current_speed", 0)
    previous_speed = sensor_data.get("previous_speed", 0)
    speed_drop = previous_speed - current_speed
    
    if (previous_speed > ACCIDENT_THRESHOLDS["high_speed_threshold"] and 
        speed_drop > ACCIDENT_THRESHOLDS["sudden_speed_drop"]):
        confidence_score += 0.5
        detection_methods.append("sudden_speed_drop")
        if speed_drop > 50:
            severity = AccidentSeverity.CRITICAL
        elif speed_drop > 40:
            severity = AccidentSeverity.SEVERE
        else:
            severity = AccidentSeverity.MODERATE
    
    # 3. Phone sensor detection
    phone_acceleration = sensor_data.get("phone_acceleration", 0)
    if phone_acceleration > ACCIDENT_THRESHOLDS["phone_movement_threshold"]:
        confidence_score += 0.3
        detection_methods.append("phone_sensors")
    
    # 4. No movement detection after impact
    no_movement_time = sensor_data.get("no_movement_duration", 0)
    if no_movement_time > ACCIDENT_THRESHOLDS["no_movement_duration"]:
        confidence_score += 0.4
        detection_methods.append("no_movement")
        severity = AccidentSeverity.SEVERE
    
    # 5. Voice stress detection
    voice_stress = sensor_data.get("voice_stress_level", 0)
    if voice_stress > ACCIDENT_THRESHOLDS["voice_detection_threshold"]:
        confidence_score += 0.2
        detection_methods.append("voice_stress")
    
    # 6. Heart rate spike detection
    heart_rate = sensor_data.get("heart_rate", 0)
    if heart_rate > ACCIDENT_THRESHOLDS["heart_rate_spike"]:
        confidence_score += 0.2
        detection_methods.append("heart_rate_spike")
    
    # 7. Panic button
    if sensor_data.get("panic_button_pressed", False):
        confidence_score += 0.8
        detection_methods.append("panic_button")
        severity = AccidentSeverity.SEVERE
    
    # 8. Traditional vehicle sensors
    if sensor_data.get("airbag_deployment", False):
        confidence_score += 0.2
        detection_methods.append("airbag")
        severity = AccidentSeverity.SEVERE
    
    if sensor_data.get("rollover_detected", False):
        confidence_score += 0.3
        detection_methods.append("rollover")
        severity = AccidentSeverity.CRITICAL
    
    if sensor_data.get("crash_sensor", False):
        confidence_score += 0.1
        detection_methods.append("crash_sensor")
    
    # Only create accident if confidence is above threshold
    if confidence_score >= 0.5:
        accident = Accident(
            accident_id=str(uuid.uuid4()),
            location=Location(**sensor_data["location"]),
            severity=severity,
            detection_time=datetime.now(),
            description=f"Accident detected via: {', '.join(detection_methods)} - {severity.value} severity",
            vehicle_count=sensor_data.get("vehicle_count", 1),
            injured_count=sensor_data.get("injured_count", 0),
            fatalities=sensor_data.get("fatalities", 0),
            status=EmergencyStatus.DETECTED,
            confidence_score=confidence_score,
            sensor_data=sensor_data
        )
        return accident
    
    return None

def find_nearest_available_ambulance(accident_location: Location) -> Optional[Ambulance]:
    """Find the nearest available ambulance"""
    available_ambulances = [amb for amb in ambulances.values() if amb.is_available]
    
    if not available_ambulances:
        return None
    
    # Calculate distances and find nearest
    nearest_ambulance = None
    min_distance = float('inf')
    
    for ambulance in available_ambulances:
        distance = geodesic(
            (accident_location.latitude, accident_location.longitude),
            (ambulance.current_location.latitude, ambulance.current_location.longitude)
        ).kilometers
        
        if distance < min_distance:
            min_distance = distance
            nearest_ambulance = ambulance
    
    # Calculate ETA (rough estimate: 2 minutes per km)
    if nearest_ambulance:
        nearest_ambulance.eta_minutes = int(min_distance * 2)
    
    return nearest_ambulance

async def send_emergency_alert(accident: Accident, ambulance: Optional[Ambulance], background_tasks: BackgroundTasks):
    """Send emergency alerts to relevant parties"""
    
    # Create alert message
    message = f"""
    🚨 EMERGENCY ALERT 🚨
    
    Accident Detected:
    - Location: {accident.location.latitude}, {accident.location.longitude}
    - Severity: {accident.severity.value.upper()}
    - Time: {accident.detection_time.strftime('%Y-%m-%d %H:%M:%S')}
    - Injured: {accident.injured_count}
    - Fatalities: {accident.fatalities}
    
    """
    
    if ambulance:
        message += f"""
    Ambulance Dispatched:
    - Ambulance ID: {ambulance.ambulance_id}
    - Driver: {ambulance.driver_name}
    - ETA: {ambulance.eta_minutes} minutes
    """
    else:
        message += "\n⚠️ No available ambulances - Manual dispatch required!"
    
    # Create emergency alert
    alert = EmergencyAlert(
        alert_id=str(uuid.uuid4()),
        accident_id=accident.accident_id,
        timestamp=datetime.now(),
        recipients=["911", "emergency@hospital.com", "dispatch@ambulance.com"],
        message=message,
        priority="high"
    )
    
    emergency_alerts.append(alert)
    
    # In a real implementation, send actual notifications
    background_tasks.add_task(send_notification, alert)
    
    return alert

async def send_notification(alert: EmergencyAlert):
    """Send notification (mock implementation)"""
    # Simulate sending delay
    await asyncio.sleep(1)
    
    # In real implementation, integrate with:
    # - SMS service (Twilio, AWS SNS)
    # - Email service (SendGrid, AWS SES)
    # - Push notifications
    # - Emergency services APIs
    
    print(f"📱 Sending alert: {alert.message}")
    alert.is_sent = True

def get_address_from_coordinates(latitude: float, longitude: float) -> str:
    """Get address from coordinates using reverse geocoding"""
    try:
        geolocator = Nominatim(user_agent="healthcare_platform")
        location = geolocator.reverse(f"{latitude}, {longitude}")
        return location.address if location else f"Location: {latitude}, {longitude}"
    except:
        return f"Location: {latitude}, {longitude}"

# API Endpoints
@accident_app.get("/")
async def root():
    """Root endpoint"""
    return {
        "module": "Accident Detection & Emergency Response",
        "version": "1.0.0",
        "status": "operational",
        "active_accidents": len([a for a in accidents.values() if a.status != EmergencyStatus.RESOLVED]),
        "available_ambulances": len([a for a in ambulances.values() if a.is_available]),
        "pending_alerts": len([a for a in emergency_alerts if not a.is_sent])
    }

@accident_app.post("/detect-accident")
async def detect_accident(sensor_data: Dict[str, Any], background_tasks: BackgroundTasks):
    """Detect accident from sensor data"""
    try:
        # Detect accident
        accident = detect_accident_from_sensor_data(sensor_data)
        
        if not accident:
            return {"message": "No accident detected", "confidence": 0.0}
        
        # Store accident
        accidents[accident.accident_id] = accident
        
        # Find nearest ambulance
        nearest_ambulance = find_nearest_available_ambulance(accident.location)
        
        # Update accident status
        if nearest_ambulance:
            accident.status = EmergencyStatus.AMBULANCE_DISPATCHED
            nearest_ambulance.is_available = False
        else:
            accident.status = EmergencyStatus.ALERT_SENT
        
        # Get address
        accident.location.address = get_address_from_coordinates(
            accident.location.latitude, 
            accident.location.longitude
        )
        
        # Send emergency alerts
        alert = await send_emergency_alert(accident, nearest_ambulance, background_tasks)
        
        return {
            "accident_detected": True,
            "accident_id": accident.accident_id,
            "severity": accident.severity,
            "confidence": accident.confidence_score,
            "ambulance_dispatched": nearest_ambulance is not None,
            "ambulance_info": nearest_ambulance.dict() if nearest_ambulance else None,
            "alert_id": alert.alert_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Accident detection failed: {str(e)}")

@accident_app.get("/accidents")
async def get_accidents(status: Optional[EmergencyStatus] = None):
    """Get all accidents, optionally filtered by status"""
    if status:
        filtered_accidents = [a for a in accidents.values() if a.status == status]
    else:
        filtered_accidents = list(accidents.values())
    
    return {
        "accidents": filtered_accidents,
        "total_count": len(filtered_accidents)
    }

@accident_app.get("/accidents/{accident_id}")
async def get_accident(accident_id: str):
    """Get specific accident information"""
    if accident_id not in accidents:
        raise HTTPException(status_code=404, detail="Accident not found")
    
    accident = accidents[accident_id]
    
    # Find associated ambulance
    associated_ambulance = None
    for ambulance in ambulances.values():
        if not ambulance.is_available and ambulance.eta_minutes:
            # This is a simplified check - in real implementation, track assignments
            associated_ambulance = ambulance
            break
    
    return {
        "accident": accident,
        "associated_ambulance": associated_ambulance,
        "related_alerts": [a for a in emergency_alerts if a.accident_id == accident_id]
    }

@accident_app.post("/accidents/{accident_id}/update-status")
async def update_accident_status(accident_id: str, new_status: EmergencyStatus):
    """Update accident status"""
    if accident_id not in accidents:
        raise HTTPException(status_code=404, detail="Accident not found")
    
    accidents[accident_id].status = new_status
    
    return {
        "message": "Status updated successfully",
        "accident_id": accident_id,
        "new_status": new_status
    }

@accident_app.get("/ambulances")
async def get_ambulances():
    """Get all ambulances and their status"""
    return {
        "ambulances": list(ambulances.values()),
        "available_count": len([a for a in ambulances.values() if a.is_available]),
        "total_count": len(ambulances)
    }

@accident_app.post("/ambulances/{ambulance_id}/update-location")
async def update_ambulance_location(ambulance_id: str, location: Location):
    """Update ambulance location"""
    if ambulance_id not in ambulances:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    
    ambulances[ambulance_id].current_location = location
    ambulances[ambulance_id].current_location.address = get_address_from_coordinates(
        location.latitude, location.longitude
    )
    
    return {"message": "Location updated successfully"}

@accident_app.post("/ambulances/{ambulance_id}/set-availability")
async def set_ambulance_availability(ambulance_id: str, is_available: bool):
    """Set ambulance availability"""
    if ambulance_id not in ambulances:
        raise HTTPException(status_code=404, detail="Ambulance not found")
    
    ambulances[ambulance_id].is_available = is_available
    
    if is_available:
        ambulances[ambulance_id].eta_minutes = None
    
    return {"message": "Availability updated successfully"}

@accident_app.get("/alerts")
async def get_emergency_alerts():
    """Get all emergency alerts"""
    return {
        "alerts": emergency_alerts,
        "total_count": len(emergency_alerts),
        "sent_count": len([a for a in emergency_alerts if a.is_sent])
    }

@accident_app.post("/simulate-accident")
async def simulate_accident(
    latitude: float,
    longitude: float,
    severity: AccidentSeverity = AccidentSeverity.MODERATE,
    background_tasks: BackgroundTasks = None
):
    """Simulate an accident for testing purposes"""
    sensor_data = {
        "location": {"latitude": latitude, "longitude": longitude, "accuracy": 10.0},
        "impact_force": 6.5 if severity == AccidentSeverity.MODERATE else 8.0,
        "speed_change": 25.0,
        "airbag_deployment": severity in [AccidentSeverity.SEVERE, AccidentSeverity.CRITICAL],
        "rollover_detected": severity == AccidentSeverity.CRITICAL,
        "crash_sensor": True,
        "vehicle_count": 2,
        "injured_count": 1 if severity == AccidentSeverity.MODERATE else 2,
        "fatalities": 0
    }
    
    return await detect_accident(sensor_data, background_tasks)

@accident_app.post("/simulate-speed-accident")
async def simulate_speed_accident(
    latitude: float,
    longitude: float,
    previous_speed: float = 100.0,
    current_speed: float = 0.0,
    background_tasks: BackgroundTasks = None
):
    """Simulate speed-based accident detection (your main idea)"""
    sensor_data = {
        "location": {"latitude": latitude, "longitude": longitude, "accuracy": 10.0},
        "previous_speed": previous_speed,
        "current_speed": current_speed,
        "phone_acceleration": 12.0,
        "no_movement_duration": 35,
        "voice_stress_level": 0.4,
        "heart_rate": 130,
        "vehicle_count": 1,
        "injured_count": 1,
        "fatalities": 0
    }
    
    return await detect_accident(sensor_data, background_tasks)

@accident_app.post("/panic-button")
async def trigger_panic_button(
    latitude: float,
    longitude: float,
    background_tasks: BackgroundTasks = None
):
    """Trigger panic button for immediate emergency response"""
    sensor_data = {
        "location": {"latitude": latitude, "longitude": longitude, "accuracy": 5.0},
        "panic_button_pressed": True,
        "vehicle_count": 1,
        "injured_count": 0,
        "fatalities": 0
    }
    
    return await detect_accident(sensor_data, background_tasks)

@accident_app.post("/monitor-driving")
async def monitor_driving(
    latitude: float,
    longitude: float,
    current_speed: float,
    phone_acceleration: float = 0.0,
    heart_rate: float = 0.0,
    voice_stress: float = 0.0
):
    """Monitor driving parameters for accident detection"""
    # Store current driving data for analysis
    driving_data = {
        "timestamp": datetime.now(),
        "location": {"latitude": latitude, "longitude": longitude, "accuracy": 10.0},
        "current_speed": current_speed,
        "phone_acceleration": phone_acceleration,
        "heart_rate": heart_rate,
        "voice_stress": voice_stress
    }
    
    # Analyze for potential accident indicators
    warnings = []
    
    if current_speed > ACCIDENT_THRESHOLDS["high_speed_threshold"]:
        warnings.append("High speed detected - be cautious")
    
    if phone_acceleration > ACCIDENT_THRESHOLDS["phone_movement_threshold"] * 0.5:
        warnings.append("Sudden phone movement detected")
    
    if heart_rate > ACCIDENT_THRESHOLDS["heart_rate_spike"]:
        warnings.append("Elevated heart rate detected")
    
    if voice_stress > ACCIDENT_THRESHOLDS["voice_detection_threshold"]:
        warnings.append("Voice stress detected")
    
    return {
        "status": "monitoring",
        "warnings": warnings,
        "driving_data": driving_data,
        "safety_score": max(0, 100 - len(warnings) * 20)
    }

@accident_app.get("/emergency-contacts")
async def get_emergency_contacts():
    """Get emergency contact information"""
    contacts = [
        {
            "name": "Emergency Services",
            "phone": "911",
            "type": "emergency"
        },
        {
            "name": "Hospital Emergency",
            "phone": "+1-555-9111",
            "type": "hospital"
        },
        {
            "name": "Ambulance Dispatch",
            "phone": "+1-555-AMBULANCE",
            "type": "ambulance"
        }
    ]
    
    return {"emergency_contacts": contacts}

# Vehicle Registration Endpoints
@accident_app.post("/register-vehicle")
async def register_vehicle(vehicle_data: dict):
    """Register a new vehicle for monitoring"""
    try:
        registration_id = str(uuid.uuid4())
        
        # Create emergency contacts
        emergency_contacts = []
        for contact_data in vehicle_data.get("emergency_contacts", []):
            contact = EmergencyContact(
                contact_id=str(uuid.uuid4()),
                **contact_data
            )
            emergency_contacts.append(contact)
        
        # Create vehicle registration
        vehicle_reg = VehicleRegistration(
            registration_id=registration_id,
            vehicle_number=vehicle_data["vehicle_number"],
            owner_name=vehicle_data["owner_name"],
            owner_phone=vehicle_data["owner_phone"],
            owner_email=vehicle_data["owner_email"],
            vehicle_type=vehicle_data["vehicle_type"],
            make=vehicle_data["make"],
            model=vehicle_data["model"],
            year=vehicle_data["year"],
            emergency_contacts=emergency_contacts,
            created_at=datetime.now(),
            last_updated=datetime.now()
        )
        
        vehicle_registrations[registration_id] = vehicle_reg
        
        return {
            "success": True,
            "registration_id": registration_id,
            "message": "Vehicle registered successfully"
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Registration failed: {str(e)}")

@accident_app.get("/vehicles")
async def get_vehicles():
    """Get all registered vehicles"""
    return {
        "vehicles": list(vehicle_registrations.values()),
        "total_count": len(vehicle_registrations)
    }

@accident_app.get("/vehicles/{registration_id}")
async def get_vehicle(registration_id: str):
    """Get specific vehicle information"""
    if registration_id not in vehicle_registrations:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    return {"vehicle": vehicle_registrations[registration_id]}

# Monitoring Session Endpoints
@accident_app.post("/start-monitoring")
async def start_monitoring(registration_id: str, background_tasks: BackgroundTasks):
    """Start monitoring session for a vehicle"""
    if registration_id not in vehicle_registrations:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    
    vehicle = vehicle_registrations[registration_id]
    
    # Create monitoring session
    session_id = str(uuid.uuid4())
    monitoring_url = f"https://your-domain.com/monitor/{session_id}"
    
    session = MonitoringSession(
        session_id=session_id,
        vehicle_registration_id=registration_id,
        phone_number=vehicle.owner_phone,
        start_time=datetime.now(),
        monitoring_url=monitoring_url
    )
    
    monitoring_sessions[session_id] = session
    
    # Send monitoring link via SMS
    background_tasks.add_task(
        SMSService.send_monitoring_link,
        vehicle.owner_phone,
        vehicle.vehicle_number,
        monitoring_url
    )
    
    return {
        "success": True,
        "session_id": session_id,
        "monitoring_url": monitoring_url,
        "message": f"Monitoring link sent to {vehicle.owner_phone}"
    }

@accident_app.post("/update-location")
async def update_location(session_id: str, location_data: dict):
    """Update vehicle location and speed"""
    if session_id not in monitoring_sessions:
        raise HTTPException(status_code=404, detail="Monitoring session not found")
    
    session = monitoring_sessions[session_id]
    
    # Update location and speed
    session.current_location = Location(**location_data["location"])
    session.current_speed = location_data["speed"]
    
    # Check for accident conditions
    if session.current_speed > 0:  # Only check if vehicle is moving
        # Simulate previous speed (in real implementation, store speed history)
        previous_speed = session.current_speed + (location_data.get("speed_change", 0))
        
        if previous_speed > ACCIDENT_THRESHOLDS["high_speed_threshold"] and \
           (previous_speed - session.current_speed) > ACCIDENT_THRESHOLDS["sudden_speed_drop"]:
            
            # Trigger accident detection
            sensor_data = {
                "location": location_data["location"],
                "previous_speed": previous_speed,
                "current_speed": session.current_speed,
                "phone_acceleration": location_data.get("phone_acceleration", 0),
                "no_movement_duration": location_data.get("no_movement_duration", 0),
                "voice_stress_level": location_data.get("voice_stress", 0),
                "heart_rate": location_data.get("heart_rate", 0),
                "vehicle_count": 1,
                "injured_count": 0,
                "fatalities": 0
            }
            
            accident = detect_accident_from_sensor_data(sensor_data)
            if accident:
                accidents[accident.accident_id] = accident
                
                # Find nearest ambulance
                nearest_ambulance = find_nearest_available_ambulance(accident.location)
                
                # Send emergency alerts
                vehicle = vehicle_registrations[session.vehicle_registration_id]
                emergency_contacts = [{"name": contact.name, "phone": contact.phone} for contact in vehicle.emergency_contacts]
                
                return {
                    "accident_detected": True,
                    "accident_id": accident.accident_id,
                    "severity": accident.severity,
                    "ambulance_info": nearest_ambulance.dict() if nearest_ambulance else None,
                    "emergency_contacts": emergency_contacts
                }
    
    return {
        "success": True,
        "location_updated": True,
        "current_speed": session.current_speed
    }

@accident_app.post("/stop-monitoring")
async def stop_monitoring(session_id: str):
    """Stop monitoring session"""
    if session_id not in monitoring_sessions:
        raise HTTPException(status_code=404, detail="Monitoring session not found")
    
    session = monitoring_sessions[session_id]
    session.is_active = False
    session.end_time = datetime.now()
    
    return {
        "success": True,
        "message": "Monitoring stopped successfully"
    }

@accident_app.get("/monitoring-sessions")
async def get_monitoring_sessions():
    """Get all monitoring sessions"""
    return {
        "sessions": list(monitoring_sessions.values()),
        "active_count": len([s for s in monitoring_sessions.values() if s.is_active])
    }

# Speed Drop Simulation for Evaluation
@accident_app.post("/simulate-speed-drop")
async def simulate_speed_drop(session_id: str, background_tasks: BackgroundTasks):
    """Simulate speed drop for evaluation purposes"""
    if session_id not in monitoring_sessions:
        raise HTTPException(status_code=404, detail="Monitoring session not found")
    
    session = monitoring_sessions[session_id]
    
    # Simulate sudden speed drop
    previous_speed = 100.0  # km/h
    current_speed = 0.0     # km/h
    
    sensor_data = {
        "location": session.current_location.dict() if session.current_location else {"latitude": 0, "longitude": 0, "accuracy": 10.0},
        "previous_speed": previous_speed,
        "current_speed": current_speed,
        "phone_acceleration": 15.0,
        "no_movement_duration": 35,
        "voice_stress_level": 0.5,
        "heart_rate": 140,
        "vehicle_count": 1,
        "injured_count": 1,
        "fatalities": 0
    }
    
    accident = detect_accident_from_sensor_data(sensor_data)
    if accident:
        accidents[accident.accident_id] = accident
        
        # Find nearest ambulance
        nearest_ambulance = find_nearest_available_ambulance(accident.location)
        
        # Send emergency alerts
        vehicle = vehicle_registrations[session.vehicle_registration_id]
        emergency_contacts = [{"name": contact.name, "phone": contact.phone} for contact in vehicle.emergency_contacts]
        
        # Send SMS alerts
        for contact in vehicle.emergency_contacts:
            message = f"""
🚨 ACCIDENT ALERT 🚨

Vehicle: {vehicle.vehicle_number}
Location: {accident.location.latitude}, {accident.location.longitude}
Severity: {accident.severity.value.upper()}
Time: {accident.detection_time.strftime('%Y-%m-%d %H:%M:%S')}

Emergency services have been notified.
            """
            background_tasks.add_task(SMSService.send_sms, contact.phone, message)
        
        return {
            "accident_detected": True,
            "accident_id": accident.accident_id,
            "severity": accident.severity,
            "ambulance_info": nearest_ambulance.dict() if nearest_ambulance else None,
            "emergency_contacts": emergency_contacts,
            "message": "Speed drop simulation triggered - Emergency alerts sent"
        }
    
    return {
        "success": True,
        "message": "Speed drop simulation completed"
    }

# Enhanced Emergency Contact Management
@accident_app.post("/emergency-contacts")
async def add_emergency_contact(contact_data: dict):
    """Add emergency contact for a user"""
    try:
        contact_id = str(uuid.uuid4())
        contact = EmergencyContact(
            contact_id=contact_id,
            **contact_data
        )
        
        # In a real implementation, store in database
        # For now, we'll store in memory
        emergency_contacts[contact_id] = contact
        
        return {
            "success": True,
            "contact_id": contact_id,
            "message": "Emergency contact added successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to add contact: {str(e)}")

@accident_app.get("/emergency-contacts/{user_id}")
async def get_emergency_contacts(user_id: str):
    """Get emergency contacts for a user"""
    # In a real implementation, query database by user_id
    user_contacts = [c for c in emergency_contacts.values() if c.user_id == user_id]
    return {"contacts": user_contacts}

@accident_app.delete("/emergency-contacts/{contact_id}")
async def delete_emergency_contact(contact_id: str):
    """Delete emergency contact"""
    if contact_id not in emergency_contacts:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    del emergency_contacts[contact_id]
    return {"message": "Contact deleted successfully"}

# Family Notification System
@accident_app.post("/family-notifications/setup")
async def setup_family_notifications(setup_data: dict):
    """Setup family notification system for a user"""
    try:
        user_id = setup_data.get("user_id")
        family_members = setup_data.get("family_members", [])
        
        # Validate family members data
        for member in family_members:
            if not member.get("phone") or not member.get("name") or not member.get("relationship"):
                raise HTTPException(status_code=400, detail="Each family member must have phone, name, and relationship")
        
        # Store family members
        family_notifications[user_id] = {
            "user_id": user_id,
            "family_members": family_members,
            "is_active": True,
            "created_at": datetime.now(),
            "last_updated": datetime.now()
        }
        
        return {
            "success": True,
            "message": f"Family notification system setup for {len(family_members)} family members",
            "family_count": len(family_members)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Setup failed: {str(e)}")

@accident_app.get("/family-notifications/{user_id}")
async def get_family_notifications(user_id: str):
    """Get family notification settings for a user"""
    if user_id not in family_notifications:
        raise HTTPException(status_code=404, detail="Family notifications not setup")
    
    return family_notifications[user_id]

@accident_app.post("/family-notifications/{user_id}/send-alert")
async def send_family_alert(user_id: str, alert_data: dict, background_tasks: BackgroundTasks):
    """Send accident alert to family members"""
    if user_id not in family_notifications:
        raise HTTPException(status_code=404, detail="Family notifications not setup")
    
    family_data = family_notifications[user_id]
    
    # Send alerts to all family members
    for member in family_data["family_members"]:
        background_tasks.add_task(
            SMSService.send_accident_alert,
            member["phone"],
            member["name"],
            alert_data
        )
    
    return {
        "success": True,
        "message": f"Alerts sent to {len(family_data['family_members'])} family members",
        "recipients": len(family_data["family_members"])
    }

@accident_app.post("/family-notifications/{user_id}/send-location")
async def send_location_update(user_id: str, location_data: dict, background_tasks: BackgroundTasks):
    """Send location update to family members"""
    if user_id not in family_notifications:
        raise HTTPException(status_code=404, detail="Family notifications not setup")
    
    family_data = family_notifications[user_id]
    
    # Send location updates to all family members
    for member in family_data["family_members"]:
        background_tasks.add_task(
            SMSService.send_location_update,
            member["phone"],
            member["name"],
            location_data
        )
    
    return {
        "success": True,
        "message": f"Location updates sent to {len(family_data['family_members'])} family members"
    }

@accident_app.post("/family-notifications/{user_id}/send-safety-check")
async def send_safety_check(user_id: str, background_tasks: BackgroundTasks):
    """Send safety check to family members"""
    if user_id not in family_notifications:
        raise HTTPException(status_code=404, detail="Family notifications not setup")
    
    family_data = family_notifications[user_id]
    
    # Send safety checks to all family members
    for member in family_data["family_members"]:
        background_tasks.add_task(
            SMSService.send_safety_check,
            member["phone"],
            member["name"]
        )
    
    return {
        "success": True,
        "message": f"Safety checks sent to {len(family_data['family_members'])} family members"
    }

# Mobile App Interface Endpoints
@accident_app.post("/mobile/setup-phone-tracking")
async def setup_phone_tracking(setup_data: dict):
    """Setup phone tracking for accident detection"""
    try:
        user_id = setup_data.get("user_id")
        phone_number = setup_data.get("phone_number")
        family_members = setup_data.get("family_members", [])
        
        # Setup family notifications
        if family_members:
            family_setup = {
                "user_id": user_id,
                "family_members": family_members
            }
            await setup_family_notifications(family_setup)
        
        # Create a simple tracking session
        tracking_id = str(uuid.uuid4())
        
        return {
            "success": True,
            "tracking_id": tracking_id,
            "phone_number": phone_number,
            "family_members_count": len(family_members),
            "message": "Phone tracking setup completed successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Setup failed: {str(e)}")

@accident_app.get("/mobile/tracking-status/{tracking_id}")
async def get_tracking_status(tracking_id: str):
    """Get current tracking status"""
    # In a real implementation, check tracking status from database
    return {
        "tracking_id": tracking_id,
        "is_active": True,
        "last_update": datetime.now(),
        "status": "monitoring"
    }

@accident_app.post("/mobile/emergency-trigger")
async def trigger_mobile_emergency(emergency_data: dict, background_tasks: BackgroundTasks):
    """Trigger emergency from mobile app"""
    try:
        user_id = emergency_data.get("user_id")
        location = emergency_data.get("location", {})
        emergency_type = emergency_data.get("type", "accident")
        
        # Create emergency alert data
        alert_data = {
            "user_id": user_id,
            "location": location,
            "type": emergency_type,
            "timestamp": datetime.now().isoformat(),
            "severity": "high"
        }
        
        # Send to family members if setup
        if user_id in family_notifications:
            await send_family_alert(user_id, alert_data, background_tasks)
        
        return {
            "success": True,
            "message": "Emergency triggered successfully",
            "alert_sent": user_id in family_notifications
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Emergency trigger failed: {str(e)}")

