"""
Additional Healthcare Features Module
Telemedicine, appointments, medical records, prescription tracking, and health analytics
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

# Initialize FastAPI app
additional_app = FastAPI(
    title="Additional Healthcare Features",
    description="Telemedicine, appointments, medical records, prescription tracking, and health analytics",
    version="1.0.0"
)

# Enums
class AppointmentStatus(str, Enum):
    SCHEDULED = "scheduled"
    CONFIRMED = "confirmed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    NO_SHOW = "no_show"

class AppointmentType(str, Enum):
    CONSULTATION = "consultation"
    FOLLOW_UP = "follow_up"
    EMERGENCY = "emergency"
    TELEMEDICINE = "telemedicine"
    CHECKUP = "checkup"

class PrescriptionStatus(str, Enum):
    PENDING = "pending"
    FILLED = "filled"
    PICKED_UP = "picked_up"
    EXPIRED = "expired"
    CANCELLED = "cancelled"

class UserRole(str, Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    NURSE = "nurse"
    ADMIN = "admin"

# Data models
class User(BaseModel):
    user_id: str
    name: str
    email: str
    phone: str
    role: UserRole
    date_of_birth: Optional[datetime] = None
    address: Optional[str] = None
    emergency_contact: Optional[str] = None
    medical_history: List[str] = []
    allergies: List[str] = []
    created_at: datetime

class Doctor(BaseModel):
    doctor_id: str
    name: str
    specialty: str
    qualifications: List[str]
    experience_years: int
    consultation_fee: float
    available_slots: List[Dict[str, Any]]
    rating: float
    total_appointments: int

class Appointment(BaseModel):
    appointment_id: str
    patient_id: str
    doctor_id: str
    appointment_type: AppointmentType
    scheduled_time: datetime
    duration_minutes: int
    status: AppointmentStatus
    notes: Optional[str] = None
    symptoms: List[str] = []
    diagnosis: Optional[str] = None
    prescription_ids: List[str] = []
    created_at: datetime
    updated_at: datetime

class Prescription(BaseModel):
    prescription_id: str
    patient_id: str
    doctor_id: str
    appointment_id: str
    medications: List[Dict[str, Any]]
    instructions: str
    status: PrescriptionStatus
    created_at: datetime
    expires_at: datetime
    pharmacy: Optional[str] = None

class MedicalRecord(BaseModel):
    record_id: str
    patient_id: str
    record_type: str  # "lab_result", "imaging", "consultation", "prescription"
    title: str
    content: str
    doctor_id: str
    created_at: datetime
    file_url: Optional[str] = None
    is_private: bool = False

class TelemedicineSession(BaseModel):
    session_id: str
    patient_id: str
    doctor_id: str
    appointment_id: str
    start_time: datetime
    end_time: Optional[datetime] = None
    status: str  # "scheduled", "active", "completed", "cancelled"
    meeting_url: str
    notes: Optional[str] = None

class HealthAnalytics(BaseModel):
    patient_id: str
    period: str  # "week", "month", "year"
    vital_signs_trend: Dict[str, Any]
    medication_adherence: float
    appointment_attendance: float
    health_score: float
    risk_factors: List[str]
    recommendations: List[str]
    generated_at: datetime

# Mock data
DOCTORS_DATA = [
    {
        "doctor_id": "DOC001",
        "name": "Dr. Sarah Johnson",
        "specialty": "Cardiology",
        "qualifications": ["MD", "Fellowship in Cardiology"],
        "experience_years": 15,
        "consultation_fee": 200.0,
        "available_slots": [
            {"day": "Monday", "start": "09:00", "end": "17:00"},
            {"day": "Wednesday", "start": "09:00", "end": "17:00"},
            {"day": "Friday", "start": "09:00", "end": "17:00"}
        ],
        "rating": 4.8,
        "total_appointments": 1250
    },
    {
        "doctor_id": "DOC002",
        "name": "Dr. Michael Chen",
        "specialty": "Neurology",
        "qualifications": ["MD", "PhD in Neuroscience"],
        "experience_years": 12,
        "consultation_fee": 250.0,
        "available_slots": [
            {"day": "Tuesday", "start": "10:00", "end": "18:00"},
            {"day": "Thursday", "start": "10:00", "end": "18:00"},
            {"day": "Saturday", "start": "09:00", "end": "15:00"}
        ],
        "rating": 4.9,
        "total_appointments": 980
    },
    {
        "doctor_id": "DOC003",
        "name": "Dr. Emily Rodriguez",
        "specialty": "Pediatrics",
        "qualifications": ["MD", "Board Certified Pediatrician"],
        "experience_years": 8,
        "consultation_fee": 150.0,
        "available_slots": [
            {"day": "Monday", "start": "08:00", "end": "16:00"},
            {"day": "Tuesday", "start": "08:00", "end": "16:00"},
            {"day": "Wednesday", "start": "08:00", "end": "16:00"},
            {"day": "Thursday", "start": "08:00", "end": "16:00"},
            {"day": "Friday", "start": "08:00", "end": "16:00"}
        ],
        "rating": 4.7,
        "total_appointments": 2100
    }
]

# In-memory storage
users: Dict[str, User] = {}
doctors = {doc["doctor_id"]: Doctor(**doc) for doc in DOCTORS_DATA}
appointments: Dict[str, Appointment] = {}
prescriptions: Dict[str, Prescription] = {}
medical_records: Dict[str, MedicalRecord] = {}
telemedicine_sessions: Dict[str, TelemedicineSession] = {}
health_analytics: Dict[str, HealthAnalytics] = {}

def generate_available_slots(doctor_id: str, date: datetime) -> List[Dict[str, Any]]:
    """Generate available appointment slots for a doctor on a specific date"""
    doctor = doctors.get(doctor_id)
    if not doctor:
        return []
    
    # Get doctor's available slots for the day
    day_name = date.strftime("%A")
    day_slots = [slot for slot in doctor.available_slots if slot["day"] == day_name]
    
    if not day_slots:
        return []
    
    available_slots = []
    slot_duration = 30  # minutes
    
    for day_slot in day_slots:
        start_hour, start_min = map(int, day_slot["start"].split(":"))
        end_hour, end_min = map(int, day_slot["end"].split(":"))
        
        start_time = date.replace(hour=start_hour, minute=start_min, second=0, microsecond=0)
        end_time = date.replace(hour=end_hour, minute=end_min, second=0, microsecond=0)
        
        current_time = start_time
        while current_time + timedelta(minutes=slot_duration) <= end_time:
            # Check if slot is already booked
            is_booked = any(
                apt.scheduled_time <= current_time < apt.scheduled_time + timedelta(minutes=apt.duration_minutes)
                for apt in appointments.values()
                if apt.doctor_id == doctor_id and apt.status in [AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED]
            )
            
            if not is_booked:
                available_slots.append({
                    "time": current_time.isoformat(),
                    "duration_minutes": slot_duration,
                    "available": True
                })
            
            current_time += timedelta(minutes=slot_duration)
    
    return available_slots

def calculate_health_score(patient_id: str) -> float:
    """Calculate overall health score for a patient"""
    # This is a simplified calculation
    # In real implementation, use comprehensive health data
    
    base_score = 70.0
    
    # Check recent appointments
    recent_appointments = [
        apt for apt in appointments.values()
        if apt.patient_id == patient_id and apt.status == AppointmentStatus.COMPLETED
        and apt.scheduled_time >= datetime.now() - timedelta(days=365)
    ]
    
    if recent_appointments:
        base_score += 10.0
    
    # Check medication adherence (mock calculation)
    patient_prescriptions = [
        pres for pres in prescriptions.values()
        if pres.patient_id == patient_id and pres.status == PrescriptionStatus.FILLED
    ]
    
    if patient_prescriptions:
        base_score += 5.0
    
    # Add some randomness for demonstration
    base_score += random.uniform(-5, 5)
    
    return max(0, min(100, base_score))

# API Endpoints
@additional_app.get("/")
async def root():
    """Root endpoint"""
    return {
        "module": "Additional Healthcare Features",
        "version": "1.0.0",
        "status": "operational",
        "features": [
            "Telemedicine integration",
            "Appointment scheduling",
            "Medical records management",
            "Prescription tracking",
            "Health analytics dashboard"
        ]
    }

# User Management
@additional_app.post("/users")
async def create_user(user: User):
    """Create a new user"""
    users[user.user_id] = user
    return {"message": "User created successfully", "user_id": user.user_id}

@additional_app.get("/users/{user_id}")
async def get_user(user_id: str):
    """Get user information"""
    if user_id not in users:
        raise HTTPException(status_code=404, detail="User not found")
    return users[user_id]

# Doctor Management
@additional_app.get("/doctors")
async def get_doctors(specialty: Optional[str] = None):
    """Get all doctors, optionally filtered by specialty"""
    if specialty:
        filtered_doctors = [d for d in doctors.values() if d.specialty.lower() == specialty.lower()]
    else:
        filtered_doctors = list(doctors.values())
    
    return {"doctors": filtered_doctors, "total_count": len(filtered_doctors)}

@additional_app.get("/doctors/{doctor_id}")
async def get_doctor(doctor_id: str):
    """Get specific doctor information"""
    if doctor_id not in doctors:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctors[doctor_id]

# Appointment Management
@additional_app.post("/appointments")
async def create_appointment(appointment: Appointment):
    """Create a new appointment"""
    appointments[appointment.appointment_id] = appointment
    return {"message": "Appointment created successfully", "appointment_id": appointment.appointment_id}

@additional_app.get("/appointments")
async def get_appointments(
    patient_id: Optional[str] = None,
    doctor_id: Optional[str] = None,
    status: Optional[AppointmentStatus] = None
):
    """Get appointments with optional filters"""
    filtered_appointments = list(appointments.values())
    
    if patient_id:
        filtered_appointments = [apt for apt in filtered_appointments if apt.patient_id == patient_id]
    
    if doctor_id:
        filtered_appointments = [apt for apt in filtered_appointments if apt.doctor_id == doctor_id]
    
    if status:
        filtered_appointments = [apt for apt in filtered_appointments if apt.status == status]
    
    return {"appointments": filtered_appointments, "total_count": len(filtered_appointments)}

@additional_app.get("/appointments/{appointment_id}")
async def get_appointment(appointment_id: str):
    """Get specific appointment"""
    if appointment_id not in appointments:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointments[appointment_id]

@additional_app.get("/appointments/available-slots/{doctor_id}")
async def get_available_slots(doctor_id: str, date: str):
    """Get available appointment slots for a doctor on a specific date"""
    try:
        appointment_date = datetime.fromisoformat(date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format")
    
    slots = generate_available_slots(doctor_id, appointment_date)
    return {"doctor_id": doctor_id, "date": date, "available_slots": slots}

@additional_app.post("/appointments/{appointment_id}/update-status")
async def update_appointment_status(appointment_id: str, status: AppointmentStatus):
    """Update appointment status"""
    if appointment_id not in appointments:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    appointments[appointment_id].status = status
    appointments[appointment_id].updated_at = datetime.now()
    
    return {"message": "Appointment status updated successfully"}

# Prescription Management
@additional_app.post("/prescriptions")
async def create_prescription(prescription: Prescription):
    """Create a new prescription"""
    prescriptions[prescription.prescription_id] = prescription
    return {"message": "Prescription created successfully", "prescription_id": prescription.prescription_id}

@additional_app.get("/prescriptions")
async def get_prescriptions(patient_id: Optional[str] = None, status: Optional[PrescriptionStatus] = None):
    """Get prescriptions with optional filters"""
    filtered_prescriptions = list(prescriptions.values())
    
    if patient_id:
        filtered_prescriptions = [pres for pres in filtered_prescriptions if pres.patient_id == patient_id]
    
    if status:
        filtered_prescriptions = [pres for pres in filtered_prescriptions if pres.status == status]
    
    return {"prescriptions": filtered_prescriptions, "total_count": len(filtered_prescriptions)}

@additional_app.get("/prescriptions/{prescription_id}")
async def get_prescription(prescription_id: str):
    """Get specific prescription"""
    if prescription_id not in prescriptions:
        raise HTTPException(status_code=404, detail="Prescription not found")
    return prescriptions[prescription_id]

@additional_app.post("/prescriptions/{prescription_id}/update-status")
async def update_prescription_status(prescription_id: str, status: PrescriptionStatus):
    """Update prescription status"""
    if prescription_id not in prescriptions:
        raise HTTPException(status_code=404, detail="Prescription not found")
    
    prescriptions[prescription_id].status = status
    return {"message": "Prescription status updated successfully"}

# Medical Records Management
@additional_app.post("/medical-records")
async def create_medical_record(record: MedicalRecord):
    """Create a new medical record"""
    medical_records[record.record_id] = record
    return {"message": "Medical record created successfully", "record_id": record.record_id}

@additional_app.get("/medical-records")
async def get_medical_records(patient_id: Optional[str] = None, record_type: Optional[str] = None):
    """Get medical records with optional filters"""
    filtered_records = list(medical_records.values())
    
    if patient_id:
        filtered_records = [record for record in filtered_records if record.patient_id == patient_id]
    
    if record_type:
        filtered_records = [record for record in filtered_records if record.record_type == record_type]
    
    return {"medical_records": filtered_records, "total_count": len(filtered_records)}

@additional_app.get("/medical-records/{record_id}")
async def get_medical_record(record_id: str):
    """Get specific medical record"""
    if record_id not in medical_records:
        raise HTTPException(status_code=404, detail="Medical record not found")
    return medical_records[record_id]

# Telemedicine
@additional_app.post("/telemedicine/sessions")
async def create_telemedicine_session(session: TelemedicineSession):
    """Create a new telemedicine session"""
    telemedicine_sessions[session.session_id] = session
    return {"message": "Telemedicine session created successfully", "session_id": session.session_id}

@additional_app.get("/telemedicine/sessions")
async def get_telemedicine_sessions(patient_id: Optional[str] = None, doctor_id: Optional[str] = None):
    """Get telemedicine sessions with optional filters"""
    filtered_sessions = list(telemedicine_sessions.values())
    
    if patient_id:
        filtered_sessions = [session for session in filtered_sessions if session.patient_id == patient_id]
    
    if doctor_id:
        filtered_sessions = [session for session in filtered_sessions if session.doctor_id == doctor_id]
    
    return {"sessions": filtered_sessions, "total_count": len(filtered_sessions)}

@additional_app.get("/telemedicine/sessions/{session_id}")
async def get_telemedicine_session(session_id: str):
    """Get specific telemedicine session"""
    if session_id not in telemedicine_sessions:
        raise HTTPException(status_code=404, detail="Telemedicine session not found")
    return telemedicine_sessions[session_id]

@additional_app.post("/telemedicine/sessions/{session_id}/start")
async def start_telemedicine_session(session_id: str):
    """Start a telemedicine session"""
    if session_id not in telemedicine_sessions:
        raise HTTPException(status_code=404, detail="Telemedicine session not found")
    
    session = telemedicine_sessions[session_id]
    session.status = "active"
    session.start_time = datetime.now()
    
    return {"message": "Telemedicine session started", "meeting_url": session.meeting_url}

@additional_app.post("/telemedicine/sessions/{session_id}/end")
async def end_telemedicine_session(session_id: str, notes: Optional[str] = None):
    """End a telemedicine session"""
    if session_id not in telemedicine_sessions:
        raise HTTPException(status_code=404, detail="Telemedicine session not found")
    
    session = telemedicine_sessions[session_id]
    session.status = "completed"
    session.end_time = datetime.now()
    if notes:
        session.notes = notes
    
    return {"message": "Telemedicine session ended successfully"}

# Health Analytics
@additional_app.get("/analytics/{patient_id}")
async def get_health_analytics(patient_id: str, period: str = "month"):
    """Get health analytics for a patient"""
    if patient_id not in users:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Calculate health score
    health_score = calculate_health_score(patient_id)
    
    # Get patient's appointments
    patient_appointments = [
        apt for apt in appointments.values()
        if apt.patient_id == patient_id and apt.status == AppointmentStatus.COMPLETED
    ]
    
    # Calculate appointment attendance
    total_appointments = len(patient_appointments)
    attended_appointments = len([apt for apt in patient_appointments if apt.status == AppointmentStatus.COMPLETED])
    attendance_rate = (attended_appointments / total_appointments * 100) if total_appointments > 0 else 0
    
    # Get prescriptions
    patient_prescriptions = [
        pres for pres in prescriptions.values()
        if pres.patient_id == patient_id
    ]
    
    # Calculate medication adherence (simplified)
    filled_prescriptions = len([pres for pres in patient_prescriptions if pres.status == PrescriptionStatus.FILLED])
    adherence_rate = (filled_prescriptions / len(patient_prescriptions) * 100) if patient_prescriptions else 100
    
    # Generate recommendations
    recommendations = []
    if health_score < 60:
        recommendations.append("Schedule a comprehensive health checkup")
    if attendance_rate < 80:
        recommendations.append("Improve appointment attendance")
    if adherence_rate < 90:
        recommendations.append("Improve medication adherence")
    
    analytics = HealthAnalytics(
        patient_id=patient_id,
        period=period,
        vital_signs_trend={"heart_rate": "stable", "blood_pressure": "normal"},
        medication_adherence=adherence_rate,
        appointment_attendance=attendance_rate,
        health_score=health_score,
        risk_factors=["age", "family_history"] if health_score < 70 else [],
        recommendations=recommendations,
        generated_at=datetime.now()
    )
    
    health_analytics[patient_id] = analytics
    return analytics

@additional_app.get("/dashboard/{patient_id}")
async def get_patient_dashboard(patient_id: str):
    """Get comprehensive patient dashboard"""
    if patient_id not in users:
        raise HTTPException(status_code=404, detail="Patient not found")
    
    # Get recent appointments
    recent_appointments = [
        apt for apt in appointments.values()
        if apt.patient_id == patient_id
    ][-5:]  # Last 5 appointments
    
    # Get active prescriptions
    active_prescriptions = [
        pres for pres in prescriptions.values()
        if pres.patient_id == patient_id and pres.status in [PrescriptionStatus.PENDING, PrescriptionStatus.FILLED]
    ]
    
    # Get recent medical records
    recent_records = [
        record for record in medical_records.values()
        if record.patient_id == patient_id
    ][-5:]  # Last 5 records
    
    # Get health analytics
    analytics = health_analytics.get(patient_id)
    if not analytics:
        analytics = await get_health_analytics(patient_id)
    
    return {
        "patient": users[patient_id],
        "recent_appointments": recent_appointments,
        "active_prescriptions": active_prescriptions,
        "recent_medical_records": recent_records,
        "health_analytics": analytics,
        "upcoming_appointments": [
            apt for apt in appointments.values()
            if apt.patient_id == patient_id and apt.status == AppointmentStatus.SCHEDULED
            and apt.scheduled_time > datetime.now()
        ]
    }





