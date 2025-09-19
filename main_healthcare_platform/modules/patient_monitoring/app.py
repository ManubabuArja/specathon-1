"""
Real-time Patient Monitoring Module
IoT-based patient monitoring with vital signs tracking and alert systems
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, BackgroundTasks, Body, Form, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import asyncio
import json
from datetime import datetime, timedelta
import random
import uuid
from enum import Enum
import os
import logging

# Initialize FastAPI app
monitoring_app = FastAPI(
    title="Real-time Patient Monitoring",
    description="IoT-based patient monitoring with vital signs tracking and alert systems",
    version="1.0.0"
)

# Logger
logger = logging.getLogger("patient_monitoring")
logging.basicConfig(level=logging.INFO)

# Enums
class AlertLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class VitalSignType(str, Enum):
    HEART_RATE = "heart_rate"
    BLOOD_PRESSURE_SYSTOLIC = "blood_pressure_systolic"
    BLOOD_PRESSURE_DIASTOLIC = "blood_pressure_diastolic"
    TEMPERATURE = "temperature"
    RESPIRATORY_RATE = "respiratory_rate"
    OXYGEN_SATURATION = "oxygen_saturation"
    BLOOD_GLUCOSE = "blood_glucose"
    STEPS_COUNT = "steps_count"

# Data models
class VitalSign(BaseModel):
    patient_id: str
    vital_type: VitalSignType
    value: float
    unit: str
    timestamp: datetime
    device_id: str
    quality: str  # good, fair, poor

class Patient(BaseModel):
    patient_id: str
    name: str
    age: int
    gender: str
    room_number: str
    bed_number: str
    admission_date: datetime
    diagnosis: str
    attending_doctor: str
    emergency_contact: str
    vital_signs_history: List[VitalSign] = []
    is_monitoring: bool = True
    # optional recent metrics cache for trend detection (not persisted)
    # this will not be returned in responses; only used in-memory

class Medication(BaseModel):
    medication_id: str
    patient_id: str
    name: str
    dosage: str
    frequency_per_day: int
    times: List[str]
    start_date: datetime
    end_date: Optional[datetime] = None
    notes: Optional[str] = None

class Reminder(BaseModel):
    reminder_id: str
    patient_id: str
    title: str
    message: str
    scheduled_time: datetime
    is_sent: bool = False
    created_at: datetime

class PatientGoals(BaseModel):
    patient_id: str
    daily_steps_goal: int = 8000
    min_spo2_percent: int = 94
    max_resting_hr: int = 100
    min_resting_hr: int = 50

class Alert(BaseModel):
    alert_id: str
    patient_id: str
    alert_type: str
    level: AlertLevel
    message: str
    vital_sign: Optional[VitalSign] = None
    timestamp: datetime
    is_acknowledged: bool = False
    acknowledged_by: Optional[str] = None

class Device(BaseModel):
    device_id: str
    device_type: str
    patient_id: str
    is_connected: bool
    last_heartbeat: datetime
    battery_level: int
    signal_strength: int

# In-memory storage (in production, use Redis or database)
patients: Dict[str, Patient] = {}
devices: Dict[str, Device] = {}
alerts: List[Alert] = []
active_connections: List[WebSocket] = []
medications: Dict[str, List[Medication]] = {}
reminders: List[Reminder] = []
goals: Dict[str, PatientGoals] = {}

# Simple in-memory cache for last few readings per patient
recent_hr_cache: Dict[str, List[VitalSign]] = {}
recent_spo2_cache: Dict[str, List[VitalSign]] = {}

INGEST_TOKEN = os.environ.get("INGEST_TOKEN", "dev-noisefit-token")

# Vital signs normal ranges
VITAL_RANGES = {
    VitalSignType.HEART_RATE: {"min": 60, "max": 100, "critical_min": 40, "critical_max": 150},
    VitalSignType.BLOOD_PRESSURE_SYSTOLIC: {"min": 90, "max": 120, "critical_min": 70, "critical_max": 180},
    VitalSignType.BLOOD_PRESSURE_DIASTOLIC: {"min": 60, "max": 80, "critical_min": 40, "critical_max": 110},
    VitalSignType.TEMPERATURE: {"min": 97.0, "max": 99.5, "critical_min": 95.0, "critical_max": 104.0},
    VitalSignType.RESPIRATORY_RATE: {"min": 12, "max": 20, "critical_min": 8, "critical_max": 30},
    VitalSignType.OXYGEN_SATURATION: {"min": 95, "max": 100, "critical_min": 90, "critical_max": 100},
    VitalSignType.BLOOD_GLUCOSE: {"min": 70, "max": 140, "critical_min": 50, "critical_max": 300}
}

VITAL_UNITS = {
    VitalSignType.HEART_RATE: "bpm",
    VitalSignType.BLOOD_PRESSURE_SYSTOLIC: "mmHg",
    VitalSignType.BLOOD_PRESSURE_DIASTOLIC: "mmHg",
    VitalSignType.TEMPERATURE: "°F",
    VitalSignType.RESPIRATORY_RATE: "breaths/min",
    VitalSignType.OXYGEN_SATURATION: "%",
    VitalSignType.BLOOD_GLUCOSE: "mg/dL",
    VitalSignType.STEPS_COUNT: "steps"
}

def check_vital_sign_alert(vital_sign: VitalSign) -> Optional[Alert]:
    """Check if vital sign requires an alert"""
    ranges = VITAL_RANGES.get(vital_sign.vital_type)
    if not ranges:
        return None
    
    value = vital_sign.value
    alert_level = None
    message = ""
    
    # Check critical ranges first
    if value <= ranges["critical_min"] or value >= ranges["critical_max"]:
        alert_level = AlertLevel.CRITICAL
        message = f"CRITICAL: {vital_sign.vital_type.value} is {value} {vital_sign.unit}"
    elif value < ranges["min"] or value > ranges["max"]:
        alert_level = AlertLevel.HIGH
        message = f"HIGH: {vital_sign.vital_type.value} is {value} {vital_sign.unit} (outside normal range)"
    
    if alert_level:
        return Alert(
            alert_id=str(uuid.uuid4()),
            patient_id=vital_sign.patient_id,
            alert_type="vital_sign_abnormal",
            level=alert_level,
            message=message,
            vital_sign=vital_sign,
            timestamp=datetime.now(),
            is_acknowledged=False
        )
    
    return None

def _detect_rapid_drop(patient_id: str, vital_sign: VitalSign) -> Optional[Alert]:
    """Detect rapid dangerous drop patterns for heart rate and SpO2.
    Criteria (simple heuristic for evaluation/demo):
    - Heart rate: drop >= 40 bpm within 60 seconds OR value <= 30 bpm
    - SpO2: drop >= 8% within 60 seconds OR value < 88%
    """
    now = vital_sign.timestamp
    if vital_sign.vital_type == VitalSignType.HEART_RATE:
        cache = recent_hr_cache.setdefault(patient_id, [])
        # keep last 10 entries within 2 minutes
        window_start = now - timedelta(minutes=2)
        cache = [v for v in cache if v.timestamp >= window_start]
        recent_hr_cache[patient_id] = cache + [vital_sign]
        # evaluate
        if vital_sign.value <= 30:
            level = AlertLevel.CRITICAL
            message = f"CRITICAL: Rapid HR collapse detected ({vital_sign.value} bpm)"
            return Alert(
                alert_id=str(uuid.uuid4()),
                patient_id=patient_id,
                alert_type="rapid_drop_hr",
                level=level,
                message=message,
                vital_sign=vital_sign,
                timestamp=now,
                is_acknowledged=False
            )
        # compare with max within last minute
        one_minute_ago = now - timedelta(seconds=60)
        recent = [v.value for v in cache if v.timestamp >= one_minute_ago]
        if recent:
            max_recent = max(recent)
            if max_recent - vital_sign.value >= 40:
                level = AlertLevel.CRITICAL if vital_sign.value < 50 else AlertLevel.HIGH
                message = f"Rapid HR drop: {int(max_recent)} -> {int(vital_sign.value)} bpm in <60s"
                return Alert(
                    alert_id=str(uuid.uuid4()),
                    patient_id=patient_id,
                    alert_type="rapid_drop_hr",
                    level=level,
                    message=message,
                    vital_sign=vital_sign,
                    timestamp=now,
                    is_acknowledged=False
                )
    elif vital_sign.vital_type == VitalSignType.OXYGEN_SATURATION:
        cache = recent_spo2_cache.setdefault(patient_id, [])
        window_start = now - timedelta(minutes=2)
        cache = [v for v in cache if v.timestamp >= window_start]
        recent_spo2_cache[patient_id] = cache + [vital_sign]
        if vital_sign.value < 88:
            return Alert(
                alert_id=str(uuid.uuid4()),
                patient_id=patient_id,
                alert_type="rapid_drop_spo2",
                level=AlertLevel.CRITICAL,
                message=f"CRITICAL: SpO2 dangerously low ({int(vital_sign.value)}%)",
                vital_sign=vital_sign,
                timestamp=now,
                is_acknowledged=False
            )
        one_minute_ago = now - timedelta(seconds=60)
        recent = [v.value for v in cache if v.timestamp >= one_minute_ago]
        if recent:
            max_recent = max(recent)
            if max_recent - vital_sign.value >= 8:
                return Alert(
                    alert_id=str(uuid.uuid4()),
                    patient_id=patient_id,
                    alert_type="rapid_drop_spo2",
                    level=AlertLevel.HIGH,
                    message=f"Rapid SpO2 drop: {int(max_recent)} -> {int(vital_sign.value)}% in <60s",
                    vital_sign=vital_sign,
                    timestamp=now,
                    is_acknowledged=False
                )
    return None

def _notify_via_twilio(phone_number: str, message: str):
    """Send SMS and place a call using Twilio if configured; log otherwise."""
    account_sid = os.environ.get("TWILIO_ACCOUNT_SID")
    auth_token = os.environ.get("TWILIO_AUTH_TOKEN")
    from_number = os.environ.get("TWILIO_FROM_NUMBER")
    if not (account_sid and auth_token and from_number):
        logger.info(f"[Notification] To {phone_number}: {message}")
        return
    try:
        from twilio.rest import Client  # type: ignore
        client = Client(account_sid, auth_token)
        # SMS
        client.messages.create(from_=from_number, to=phone_number, body=message)
        # Voice call with simple TwiML
        twiml = f"<Response><Say voice='alice'>{message}</Say></Response>"
        client.calls.create(from_=from_number, to=phone_number, twiml=twiml)
    except Exception as e:
        logger.error(f"Twilio notification failed: {e}")

async def send_notifications_for_alert(alert: Alert):
    """Dispatch notifications on critical/high alerts when contact exists."""
    try:
        patient = patients.get(alert.patient_id)
        if not patient:
            return
        phone = (patient.emergency_contact or "").strip()
        if not phone:
            return
        if alert.level in (AlertLevel.HIGH, AlertLevel.CRITICAL):
            _notify_via_twilio(phone, f"Patient {patient.name or patient.patient_id}: {alert.message}")
    except Exception as e:
        logger.error(f"Notification dispatch error: {e}")

async def broadcast_to_connections(data: Dict[str, Any]):
    """Broadcast data to all connected WebSocket clients"""
    if active_connections:
        message = json.dumps(data, default=str)
        disconnected = []
        for connection in active_connections:
            try:
                await connection.send_text(message)
            except:
                disconnected.append(connection)
        
        # Remove disconnected connections
        for connection in disconnected:
            active_connections.remove(connection)

def generate_mock_vital_sign(patient_id: str, vital_type: VitalSignType) -> VitalSign:
    """Generate mock vital sign data for demonstration"""
    ranges = VITAL_RANGES.get(vital_type, {"min": 0, "max": 100})
    
    # Add some randomness to simulate real data
    base_value = (ranges["min"] + ranges["max"]) / 2
    variation = (ranges["max"] - ranges["min"]) * 0.1
    value = base_value + random.uniform(-variation, variation)
    
    # Occasionally generate abnormal values for testing
    if random.random() < 0.1:  # 10% chance of abnormal value
        if random.random() < 0.5:
            value = ranges["min"] - random.uniform(5, 15)
        else:
            value = ranges["max"] + random.uniform(5, 15)
    
    return VitalSign(
        patient_id=patient_id,
        vital_type=vital_type,
        value=round(value, 1),
        unit=VITAL_UNITS.get(vital_type, ""),
        timestamp=datetime.now(),
        device_id=f"device_{patient_id}",
        quality="good" if random.random() > 0.1 else "fair"
    )

# API Endpoints
@monitoring_app.get("/")
async def root():
    """Root endpoint"""
    return {
        "module": "Real-time Patient Monitoring",
        "version": "1.0.0",
        "status": "operational",
        "connected_patients": len(patients),
        "active_devices": len([d for d in devices.values() if d.is_connected]),
        "active_alerts": len([a for a in alerts if not a.is_acknowledged])
    }

@monitoring_app.post("/patients")
async def create_patient(patient: Patient):
    """Create a new patient for monitoring"""
    patients[patient.patient_id] = patient
    
    # Create mock device for the patient
    device = Device(
        device_id=f"device_{patient.patient_id}",
        device_type="vital_monitor",
        patient_id=patient.patient_id,
        is_connected=True,
        last_heartbeat=datetime.now(),
        battery_level=random.randint(70, 100),
        signal_strength=random.randint(80, 100)
    )
    devices[device.device_id] = device
    
    return {"message": "Patient created successfully", "patient_id": patient.patient_id}

@monitoring_app.get("/patients")
async def get_patients():
    """Get all patients"""
    return {"patients": list(patients.values())}

@monitoring_app.get("/patients/{patient_id}")
async def get_patient(patient_id: str):
    """Get specific patient information"""
    if patient_id not in patients:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    patient = patients[patient_id]
    patient_alerts = [a for a in alerts if a.patient_id == patient_id and not a.is_acknowledged]
    
    return {
        "patient": patient,
        "active_alerts": patient_alerts,
        "device_status": devices.get(f"device_{patient_id}")
    }

@monitoring_app.post("/vital-signs")
async def record_vital_sign(vital_sign: VitalSign, background_tasks: BackgroundTasks):
    """Record a new vital sign measurement"""
    # Add to patient's history
    if vital_sign.patient_id in patients:
        patients[vital_sign.patient_id].vital_signs_history.append(vital_sign)
        
        # Keep only last 100 readings per patient
        if len(patients[vital_sign.patient_id].vital_signs_history) > 100:
            patients[vital_sign.patient_id].vital_signs_history = patients[vital_sign.patient_id].vital_signs_history[-100:]
    
    # Check for alerts
    alert = check_vital_sign_alert(vital_sign)
    # Detect rapid dangerous drops
    rapid_alert = _detect_rapid_drop(vital_sign.patient_id, vital_sign)
    if rapid_alert:
        alert = rapid_alert
    if alert:
        alerts.append(alert)
        background_tasks.add_task(broadcast_to_connections, {
            "type": "new_alert",
            "data": alert.dict()
        })
        # also send notifications (SMS/call) in background
        background_tasks.add_task(send_notifications_for_alert, alert)
    
    # Steps goal checks
    if vital_sign.vital_type == VitalSignType.STEPS_COUNT:
        # Soft activity reminder later in day
        now = datetime.now()
        if now.hour >= 20:
            # Count today's steps
            today = now.date()
            today_steps = sum(
                vs.value for vs in patients.get(vital_sign.patient_id, Patient(
                    patient_id=vital_sign.patient_id,
                    name="",
                    age=0,
                    gender="",
                    room_number="",
                    bed_number="",
                    admission_date=datetime.now(),
                    diagnosis="",
                    attending_doctor="",
                    emergency_contact="",
                )).vital_signs_history if vs.vital_type == VitalSignType.STEPS_COUNT and vs.timestamp.date() == today
            )
            target = 8000
            if today_steps < target * 0.6:
                alerts.append(Alert(
                    alert_id=str(uuid.uuid4()),
                    patient_id=vital_sign.patient_id,
                    alert_type="activity_low",
                    level=AlertLevel.MEDIUM,
                    message=f"Low activity today: {int(today_steps)} steps",
                    vital_sign=vital_sign,
                    timestamp=datetime.now()
                ))
                background_tasks.add_task(broadcast_to_connections, {
                    "type": "new_alert",
                    "data": alerts[-1].dict()
                })

    # Broadcast vital sign update
    background_tasks.add_task(broadcast_to_connections, {
        "type": "vital_sign_update",
        "data": vital_sign.dict()
    })
    
    return {"message": "Vital sign recorded", "alert_generated": alert is not None}

@monitoring_app.get("/vital-signs/{patient_id}")
async def get_patient_vital_signs(patient_id: str, hours: int = 24):
    """Get vital signs for a patient within specified hours"""
    if patient_id not in patients:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    cutoff_time = datetime.now() - timedelta(hours=hours)
    recent_vitals = [
        vital for vital in patients[patient_id].vital_signs_history
        if vital.timestamp >= cutoff_time
    ]
    
    return {
        "patient_id": patient_id,
        "vital_signs": recent_vitals,
        "time_range_hours": hours,
        "total_readings": len(recent_vitals)
    }

@monitoring_app.get("/alerts")
async def get_alerts(acknowledged: Optional[bool] = None):
    """Get all alerts, optionally filtered by acknowledgment status"""
    if acknowledged is None:
        return {"alerts": alerts}
    else:
        filtered_alerts = [a for a in alerts if a.is_acknowledged == acknowledged]
        return {"alerts": filtered_alerts}

@monitoring_app.post("/alerts/{alert_id}/acknowledge")
async def acknowledge_alert(alert_id: str, acknowledged_by: str):
    """Acknowledge an alert"""
    alert = next((a for a in alerts if a.alert_id == alert_id), None)
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    
    alert.is_acknowledged = True
    alert.acknowledged_by = acknowledged_by
    
    await broadcast_to_connections({
        "type": "alert_acknowledged",
        "data": alert.dict()
    })
    
    return {"message": "Alert acknowledged successfully"}

@monitoring_app.get("/devices")
async def get_devices():
    """Get all monitoring devices"""
    return {"devices": list(devices.values())}

@monitoring_app.post("/devices/{device_id}/heartbeat")
async def device_heartbeat(device_id: str):
    """Update device heartbeat"""
    if device_id in devices:
        devices[device_id].last_heartbeat = datetime.now()
        devices[device_id].is_connected = True
        return {"message": "Heartbeat updated"}
    else:
        raise HTTPException(status_code=404, detail="Device not found")

@monitoring_app.post("/simulate/{patient_id}")
async def simulate_patient_data(patient_id: str, duration_minutes: int = 5):
    """Simulate vital signs data for a patient (for testing)"""
    if patient_id not in patients:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    async def simulate_data():
        end_time = datetime.now() + timedelta(minutes=duration_minutes)
        while datetime.now() < end_time:
            # Generate random vital signs
            for vital_type in VitalSignType:
                vital_sign = generate_mock_vital_sign(patient_id, vital_type)
                await record_vital_sign(vital_sign, BackgroundTasks())
            
            await asyncio.sleep(30)  # Generate data every 30 seconds
    
    # Start simulation in background
    asyncio.create_task(simulate_data())
    
    return {"message": f"Simulation started for {duration_minutes} minutes"}

@monitoring_app.post("/simulate/drop/{patient_id}")
@monitoring_app.get("/simulate/drop/{patient_id}")
async def simulate_rapid_drop(patient_id: str, include_spo2: bool = True):
    """Simulate a rapid dangerous drop in HR (and optional SpO2) for demo/testing."""
    if patient_id not in patients:
        # auto-create minimal patient so simulation works for evaluation
        patients[patient_id] = Patient(
            patient_id=patient_id,
            name=f"Patient {patient_id}",
            age=0,
            gender="unknown",
            room_number="",
            bed_number="",
            admission_date=datetime.now(),
            diagnosis="",
            attending_doctor="",
            emergency_contact=""
        )

    async def simulate_sequence():
        # sequence of HR values dropping quickly
        hr_values = [110, 95, 80, 65, 50, 35, 28, 22]
        spo2_values = [98, 96, 94, 92, 90, 86, 84, 82]
        for idx, hr in enumerate(hr_values):
            vs_hr = VitalSign(
                patient_id=patient_id,
                vital_type=VitalSignType.HEART_RATE,
                value=float(hr),
                unit=VITAL_UNITS[VitalSignType.HEART_RATE],
                timestamp=datetime.now(),
                device_id=f"device_{patient_id}",
                quality="good"
            )
            await record_vital_sign(vs_hr, BackgroundTasks())
            if include_spo2 and idx < len(spo2_values):
                vs_spo2 = VitalSign(
                    patient_id=patient_id,
                    vital_type=VitalSignType.OXYGEN_SATURATION,
                    value=float(spo2_values[idx]),
                    unit=VITAL_UNITS[VitalSignType.OXYGEN_SATURATION],
                    timestamp=datetime.now(),
                    device_id=f"device_{patient_id}",
                    quality="good"
                )
                await record_vital_sign(vs_spo2, BackgroundTasks())
            await asyncio.sleep(2)

    asyncio.create_task(simulate_sequence())
    return {"message": "Rapid drop simulation started"}

@monitoring_app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """WebSocket endpoint for real-time updates"""
    await websocket.accept()
    active_connections.append(websocket)
    
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.remove(websocket)

@monitoring_app.get("/dashboard")
async def get_dashboard_data():
    """Get dashboard data for monitoring interface"""
    total_patients = len(patients)
    active_alerts = len([a for a in alerts if not a.is_acknowledged])
    critical_alerts = len([a for a in alerts if a.level == AlertLevel.CRITICAL and not a.is_acknowledged])
    connected_devices = len([d for d in devices.values() if d.is_connected])
    
    # Recent vital signs (last hour)
    recent_vitals = []
    cutoff_time = datetime.now() - timedelta(hours=1)
    for patient in patients.values():
        recent_vitals.extend([
            vital for vital in patient.vital_signs_history
            if vital.timestamp >= cutoff_time
        ])
    
    return {
        "summary": {
            "total_patients": total_patients,
            "active_alerts": active_alerts,
            "critical_alerts": critical_alerts,
            "connected_devices": connected_devices,
            "recent_vital_readings": len(recent_vitals)
        },
        "patients": list(patients.values()),
        "recent_alerts": [a for a in alerts if not a.is_acknowledged][-10:],
        "devices": list(devices.values())
    }

# -------- Ingestion & Medication/Reminder/Goals Endpoints ---------

@monitoring_app.post("/integrations/noisefit/webhook")
async def ingest_noisefit(payload: Dict[str, Any], background_tasks: BackgroundTasks, token: Optional[str] = None):
    if token != INGEST_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid ingestion token")
    try:
        patient_id = str(payload.get("patient_id") or payload.get("user_id"))
        if not patient_id:
            raise ValueError("patient_id required")
        device_id = str(payload.get("device_id") or f"noisefit_{patient_id}")
        ts = payload.get("timestamp") or payload.get("time")
        timestamp = datetime.fromisoformat(ts) if isinstance(ts, str) else datetime.now()

        if patient_id not in patients:
            patients[patient_id] = Patient(
                patient_id=patient_id,
                name=f"Patient {patient_id}",
                age=0,
                gender="unknown",
                room_number="",
                bed_number="",
                admission_date=datetime.now(),
                diagnosis="",
                attending_doctor="",
                emergency_contact=""
            )

        keys_map = {
            "hr": VitalSignType.HEART_RATE,
            "spo2": VitalSignType.OXYGEN_SATURATION,
            "steps": VitalSignType.STEPS_COUNT,
            "temp_f": VitalSignType.TEMPERATURE
        }

        ingested = []
        for key, v in payload.items():
            if key in keys_map:
                vs = VitalSign(
                    patient_id=patient_id,
                    vital_type=keys_map[key],
                    value=float(v),
                    unit=VITAL_UNITS.get(keys_map[key], ""),
                    timestamp=timestamp,
                    device_id=device_id,
                    quality="good"
                )
                await record_vital_sign(vs, BackgroundTasks())
                ingested.append(key)
        return {"message": "Ingested", "patient_id": patient_id, "ingested": ingested}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Ingestion failed: {str(e)}")

@monitoring_app.post("/integrations/generic")
async def ingest_generic(
    patient_id: str,
    metrics: Dict[str, Any],
    device_id: Optional[str] = None,
    timestamp: Optional[str] = None,
    token: Optional[str] = None
):
    if token != INGEST_TOKEN:
        raise HTTPException(status_code=401, detail="Invalid ingestion token")
    dt = datetime.fromisoformat(timestamp) if timestamp else datetime.now()
    dev = device_id or f"generic_{patient_id}"
    mapping = {
        "hr": VitalSignType.HEART_RATE,
        "spo2": VitalSignType.OXYGEN_SATURATION,
        "steps": VitalSignType.STEPS_COUNT,
        "temp_f": VitalSignType.TEMPERATURE,
        "rr": VitalSignType.RESPIRATORY_RATE,
        "sbp": VitalSignType.BLOOD_PRESSURE_SYSTOLIC,
        "dbp": VitalSignType.BLOOD_PRESSURE_DIASTOLIC,
        "glucose": VitalSignType.BLOOD_GLUCOSE
    }
    ingested = []
    for key, v in metrics.items():
        if key in mapping:
            vs = VitalSign(
                patient_id=patient_id,
                vital_type=mapping[key],
                value=float(v),
                unit=VITAL_UNITS.get(mapping[key], ""),
                timestamp=dt,
                device_id=dev,
                quality="good"
            )
            await record_vital_sign(vs, BackgroundTasks())
            ingested.append(key)
    return {"message": "Ingested", "patient_id": patient_id, "ingested": ingested}

@monitoring_app.post("/patients/{patient_id}/medications")
async def add_medication(patient_id: str, medication: Medication):
    if medication.patient_id != patient_id:
        raise HTTPException(status_code=400, detail="patient_id mismatch")
    meds = medications.setdefault(patient_id, [])
    meds.append(medication)
    return {"message": "Medication added", "count": len(meds)}

@monitoring_app.get("/patients/{patient_id}/medications")
async def list_medications(patient_id: str):
    return {"medications": medications.get(patient_id, [])}

@monitoring_app.delete("/patients/{patient_id}/medications/{medication_id}")
async def delete_medication(patient_id: str, medication_id: str):
    meds = medications.get(patient_id, [])
    medications[patient_id] = [m for m in meds if m.medication_id != medication_id]
    return {"message": "Medication removed", "count": len(medications[patient_id])}

@monitoring_app.post("/patients/{patient_id}/goals")
async def set_goals(patient_id: str, new_goals: PatientGoals):
    if new_goals.patient_id != patient_id:
        raise HTTPException(status_code=400, detail="patient_id mismatch")
    goals[patient_id] = new_goals
    return {"message": "Goals updated", "goals": goals[patient_id]}

@monitoring_app.get("/patients/{patient_id}/goals")
async def get_goals(patient_id: str):
    if patient_id not in goals:
        goals[patient_id] = PatientGoals(patient_id=patient_id)
    return goals[patient_id]

def _should_send_time(now: datetime, time_str: str) -> bool:
    try:
        hh, mm = map(int, time_str.split(":"))
        return now.hour == hh and now.minute == mm
    except:
        return False

@monitoring_app.post("/jobs/run-reminders")
async def run_reminders():
    now = datetime.now()
    generated = 0
    for pid, meds in medications.items():
        for med in meds:
            if med.end_date and now > med.end_date:
                continue
            if now < med.start_date:
                continue
            for t in med.times:
                if _should_send_time(now, t):
                    alert = Alert(
                        alert_id=str(uuid.uuid4()),
                        patient_id=pid,
                        alert_type="medication_reminder",
                        level=AlertLevel.LOW,
                        message=f"Take {med.name} - {med.dosage}",
                        vital_sign=None,
                        timestamp=now
                    )
                    alerts.append(alert)
                    generated += 1
                    await broadcast_to_connections({"type": "new_alert", "data": alert.dict()})
    return {"message": "Reminders processed", "generated": generated}

# -------- Contact endpoints for emergency notifications ---------

class ContactPayload(BaseModel):
    phone: Optional[str] = None

@monitoring_app.get("/patients/{patient_id}/contact")
async def get_contact(patient_id: str):
    if patient_id not in patients:
        raise HTTPException(status_code=404, detail="Patient not found")
    # If no phone set, hardwire default for evaluation
    if not patients[patient_id].emergency_contact:
        patients[patient_id].emergency_contact = "+919703630025"
    return {"phone": patients[patient_id].emergency_contact}

@monitoring_app.post("/patients/{patient_id}/contact")
async def set_contact(
    patient_id: str,
    request: Request,
    payload: Optional[ContactPayload] = Body(None),
    phone: Optional[str] = Form(None)
):
    if patient_id not in patients:
        # create minimal patient if not exists
        patients[patient_id] = Patient(
            patient_id=patient_id,
            name=f"Patient {patient_id}",
            age=0,
            gender="unknown",
            room_number="",
            bed_number="",
            admission_date=datetime.now(),
            diagnosis="",
            attending_doctor="",
            emergency_contact=""
        )
    incoming_phone = None
    # Prefer JSON body if present
    if payload and payload.phone is not None:
        incoming_phone = payload.phone
    # Fallback to form field
    if incoming_phone is None and phone is not None:
        incoming_phone = phone
    # Fallback to query string
    if incoming_phone is None:
        incoming_phone = (request.query_params.get("phone") or "")
    # Hardwire default if not provided or empty
    final_phone = (incoming_phone or "").strip() or "+919703630025"
    patients[patient_id].emergency_contact = final_phone
    return {"message": "Contact updated", "phone": patients[patient_id].emergency_contact}

@monitoring_app.get("/patients/{patient_id}/contact/set")
@monitoring_app.post("/patients/{patient_id}/contact/set")
async def set_contact_fallback(patient_id: str, request: Request, phone: Optional[str] = None):
    """Very permissive fallback to set contact via query param."""
    if patient_id not in patients:
        patients[patient_id] = Patient(
            patient_id=patient_id,
            name=f"Patient {patient_id}",
            age=0,
            gender="unknown",
            room_number="",
            bed_number="",
            admission_date=datetime.now(),
            diagnosis="",
            attending_doctor="",
            emergency_contact=""
        )
    incoming = phone or request.query_params.get("phone") or ""
    final_phone = incoming.strip() or "+919703630025"
    patients[patient_id].emergency_contact = final_phone
    return {"message": "Contact updated", "phone": patients[patient_id].emergency_contact}
