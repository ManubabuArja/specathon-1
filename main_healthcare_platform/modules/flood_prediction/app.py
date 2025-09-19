"""
Flood Prediction & Hospital Readiness Module
Provides real-time flood risk assessment and hospital resource planning
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import requests
import json
from datetime import datetime, timedelta
import asyncio
import aiohttp
from geopy.geocoders import Nominatim
import folium
from io import StringIO

# Initialize FastAPI app
flood_app = FastAPI(
    title="Flood Prediction & Hospital Readiness",
    description="Real-time flood risk assessment and hospital resource planning",
    version="1.0.0"
)

# Data models
class Location(BaseModel):
    latitude: float
    longitude: float
    address: Optional[str] = None

class FloodRisk(BaseModel):
    risk_level: str  # low, medium, high, critical
    probability: float  # 0.0 to 1.0
    expected_water_level: float  # in meters
    time_to_flood: Optional[int] = None  # hours
    affected_areas: List[str]
    recommendations: List[str]

class HospitalResource(BaseModel):
    hospital_id: str
    name: str
    location: Location
    capacity: int
    current_patients: int
    available_beds: int
    emergency_equipment: Dict[str, int]
    flood_preparedness: str  # low, medium, high
    evacuation_plan: bool

class FloodAlert(BaseModel):
    alert_id: str
    severity: str
    message: str
    affected_hospitals: List[str]
    timestamp: datetime
    actions_required: List[str]

# Mock data for demonstration
HOSPITALS_DATA = [
    {
        "hospital_id": "H001",
        "name": "City General Hospital",
        "location": {"latitude": 40.7128, "longitude": -74.0060},
        "capacity": 500,
        "current_patients": 320,
        "available_beds": 180,
        "emergency_equipment": {"ventilators": 50, "defibrillators": 25, "ambulances": 15},
        "flood_preparedness": "high",
        "evacuation_plan": True
    },
    {
        "hospital_id": "H002", 
        "name": "Riverside Medical Center",
        "location": {"latitude": 40.7589, "longitude": -73.9851},
        "capacity": 300,
        "current_patients": 250,
        "available_beds": 50,
        "emergency_equipment": {"ventilators": 30, "defibrillators": 15, "ambulances": 8},
        "flood_preparedness": "medium",
        "evacuation_plan": True
    },
    {
        "hospital_id": "H003",
        "name": "Downtown Emergency Hospital", 
        "location": {"latitude": 40.7505, "longitude": -73.9934},
        "capacity": 200,
        "current_patients": 180,
        "available_beds": 20,
        "emergency_equipment": {"ventilators": 20, "defibrillators": 10, "ambulances": 5},
        "flood_preparedness": "low",
        "evacuation_plan": False
    }
]

# Weather API integration (mock for demonstration)
async def get_weather_data(location: Location) -> Dict[str, Any]:
    """Get weather data for a specific location"""
    # In a real implementation, this would call a weather API like OpenWeatherMap
    # For demonstration, we'll return mock data
    return {
        "temperature": 22.5,
        "humidity": 85,
        "precipitation": 15.2,  # mm
        "wind_speed": 12.3,
        "pressure": 1013.25,
        "forecast": [
            {"hour": 0, "precipitation": 5.2},
            {"hour": 6, "precipitation": 12.8},
            {"hour": 12, "precipitation": 18.5},
            {"hour": 18, "precipitation": 22.1}
        ]
    }

async def calculate_flood_risk(location: Location, weather_data: Dict[str, Any]) -> FloodRisk:
    """Calculate flood risk based on location and weather data"""
    
    # Simple flood risk calculation (in real implementation, use ML models)
    precipitation = weather_data.get("precipitation", 0)
    humidity = weather_data.get("humidity", 0)
    
    # Risk factors
    risk_score = 0
    
    if precipitation > 20:
        risk_score += 0.4
    elif precipitation > 10:
        risk_score += 0.2
        
    if humidity > 80:
        risk_score += 0.2
    elif humidity > 70:
        risk_score += 0.1
        
    # Location-based risk (simplified)
    if location.latitude > 40.7:  # Example: higher risk in certain areas
        risk_score += 0.2
        
    # Determine risk level
    if risk_score >= 0.7:
        risk_level = "critical"
        probability = min(risk_score, 0.95)
    elif risk_score >= 0.5:
        risk_level = "high"
        probability = risk_score
    elif risk_score >= 0.3:
        risk_level = "medium"
        probability = risk_score
    else:
        risk_level = "low"
        probability = risk_score
    
    # Generate recommendations
    recommendations = []
    if risk_level == "critical":
        recommendations.extend([
            "Immediate evacuation of low-lying areas",
            "Activate emergency protocols",
            "Prepare hospital evacuation plans",
            "Deploy emergency response teams"
        ])
    elif risk_level == "high":
        recommendations.extend([
            "Prepare for potential flooding",
            "Check emergency equipment",
            "Review evacuation procedures",
            "Monitor water levels closely"
        ])
    elif risk_level == "medium":
        recommendations.extend([
            "Monitor weather conditions",
            "Prepare emergency supplies",
            "Review flood preparedness plans"
        ])
    else:
        recommendations.append("Continue normal operations with weather monitoring")
    
    return FloodRisk(
        risk_level=risk_level,
        probability=probability,
        expected_water_level=precipitation * 0.1,  # Simplified calculation
        time_to_flood=6 if risk_level in ["high", "critical"] else None,
        affected_areas=["Downtown", "Riverside", "Industrial District"],
        recommendations=recommendations
    )

def assess_hospital_readiness(hospitals: List[Dict], flood_risk: FloodRisk) -> List[HospitalResource]:
    """Assess hospital readiness for flood conditions"""
    hospital_resources = []
    
    for hospital in hospitals:
        # Calculate available capacity
        available_beds = hospital["capacity"] - hospital["current_patients"]
        
        # Adjust for flood preparedness
        if hospital["flood_preparedness"] == "high":
            capacity_multiplier = 1.0
        elif hospital["flood_preparedness"] == "medium":
            capacity_multiplier = 0.8
        else:
            capacity_multiplier = 0.6
            
        adjusted_capacity = int(available_beds * capacity_multiplier)
        
        hospital_resource = HospitalResource(
            hospital_id=hospital["hospital_id"],
            name=hospital["name"],
            location=Location(**hospital["location"]),
            capacity=hospital["capacity"],
            current_patients=hospital["current_patients"],
            available_beds=adjusted_capacity,
            emergency_equipment=hospital["emergency_equipment"],
            flood_preparedness=hospital["flood_preparedness"],
            evacuation_plan=hospital["evacuation_plan"]
        )
        
        hospital_resources.append(hospital_resource)
    
    return hospital_resources

# API Endpoints
@flood_app.get("/")
async def root():
    """Root endpoint"""
    return {
        "module": "Flood Prediction & Hospital Readiness",
        "version": "1.0.0",
        "status": "operational"
    }

@flood_app.post("/assess-risk")
async def assess_flood_risk(location: Location):
    """Assess flood risk for a specific location"""
    try:
        # Get weather data
        weather_data = await get_weather_data(location)
        
        # Calculate flood risk
        flood_risk = await calculate_flood_risk(location, weather_data)
        
        # Assess hospital readiness
        hospital_resources = assess_hospital_readiness(HOSPITALS_DATA, flood_risk)
        
        return {
            "location": location,
            "weather_data": weather_data,
            "flood_risk": flood_risk,
            "hospital_resources": hospital_resources,
            "assessment_timestamp": datetime.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Risk assessment failed: {str(e)}")

@flood_app.get("/hospitals")
async def get_hospitals():
    """Get all hospitals and their current status"""
    return {
        "hospitals": HOSPITALS_DATA,
        "total_hospitals": len(HOSPITALS_DATA),
        "timestamp": datetime.now().isoformat()
    }

@flood_app.get("/hospitals/{hospital_id}")
async def get_hospital(hospital_id: str):
    """Get specific hospital information"""
    hospital = next((h for h in HOSPITALS_DATA if h["hospital_id"] == hospital_id), None)
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    return hospital

@flood_app.post("/alerts")
async def create_flood_alert(alert: FloodAlert):
    """Create a new flood alert"""
    # In a real implementation, this would:
    # 1. Store the alert in a database
    # 2. Send notifications to relevant hospitals
    # 3. Update emergency response systems
    
    return {
        "message": "Flood alert created successfully",
        "alert_id": alert.alert_id,
        "timestamp": datetime.now().isoformat()
    }

@flood_app.get("/alerts")
async def get_active_alerts():
    """Get all active flood alerts"""
    # Mock active alerts
    active_alerts = [
        {
            "alert_id": "A001",
            "severity": "high",
            "message": "Heavy rainfall expected in downtown area",
            "affected_hospitals": ["H001", "H003"],
            "timestamp": datetime.now().isoformat(),
            "actions_required": ["Prepare for patient evacuation", "Check emergency equipment"]
        }
    ]
    
    return {
        "alerts": active_alerts,
        "total_alerts": len(active_alerts)
    }

@flood_app.get("/map")
async def get_flood_risk_map(location: Location):
    """Generate a flood risk map for the area"""
    try:
        # Create a map centered on the location
        m = folium.Map(
            location=[location.latitude, location.longitude],
            zoom_start=12
        )
        
        # Add flood risk markers
        risk_colors = {
            "low": "green",
            "medium": "yellow", 
            "high": "orange",
            "critical": "red"
        }
        
        # Get flood risk for the location
        weather_data = await get_weather_data(location)
        flood_risk = await calculate_flood_risk(location, weather_data)
        
        # Add risk marker
        folium.Marker(
            [location.latitude, location.longitude],
            popup=f"Flood Risk: {flood_risk.risk_level.upper()}",
            icon=folium.Icon(color=risk_colors[flood_risk.risk_level])
        ).add_to(m)
        
        # Add hospital markers
        for hospital in HOSPITALS_DATA:
            folium.Marker(
                [hospital["location"]["latitude"], hospital["location"]["longitude"]],
                popup=f"Hospital: {hospital['name']}\nPreparedness: {hospital['flood_preparedness']}",
                icon=folium.Icon(color="blue", icon="hospital")
            ).add_to(m)
        
        # Convert map to HTML string
        map_html = m._repr_html_()
        
        return {
            "map_html": map_html,
            "flood_risk": flood_risk,
            "hospitals": HOSPITALS_DATA
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Map generation failed: {str(e)}")

@flood_app.get("/recommendations")
async def get_recommendations(location: Location):
    """Get flood preparedness recommendations for a location"""
    weather_data = await get_weather_data(location)
    flood_risk = await calculate_flood_risk(location, weather_data)
    
    general_recommendations = [
        "Monitor local weather alerts and flood warnings",
        "Prepare emergency supply kits with food, water, and medications",
        "Identify evacuation routes and emergency shelters",
        "Keep important documents in waterproof containers",
        "Install flood barriers or sandbags if in high-risk areas"
    ]
    
    hospital_recommendations = [
        "Review and update flood preparedness plans",
        "Ensure emergency equipment is functional and accessible",
        "Train staff on evacuation procedures",
        "Establish communication protocols with emergency services",
        "Prepare backup power and water supplies"
    ]
    
    return {
        "location": location,
        "flood_risk": flood_risk,
        "general_recommendations": general_recommendations,
        "hospital_recommendations": hospital_recommendations,
        "priority_actions": flood_risk.recommendations
    }





