"""
Smart Ambulance Navigation Module
Intelligent ambulance routing with real-time traffic analysis and hospital availability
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
import math

# Initialize FastAPI app
navigation_app = FastAPI(
    title="Smart Ambulance Navigation",
    description="Intelligent ambulance routing with real-time traffic analysis and hospital availability",
    version="1.0.0"
)

# Enums
class HospitalType(str, Enum):
    GENERAL = "general"
    TRAUMA = "trauma"
    PEDIATRIC = "pediatric"
    CARDIAC = "cardiac"
    NEUROLOGY = "neurology"
    EMERGENCY = "emergency"

class RouteStatus(str, Enum):
    CALCULATING = "calculating"
    READY = "ready"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class TrafficCondition(str, Enum):
    LIGHT = "light"
    MODERATE = "moderate"
    HEAVY = "heavy"
    CONGESTED = "congested"

# Data models
class Location(BaseModel):
    latitude: float
    longitude: float
    address: Optional[str] = None
    accuracy: float = 10.0

class Hospital(BaseModel):
    hospital_id: str
    name: str
    location: Location
    hospital_type: HospitalType
    emergency_capacity: int
    current_emergency_patients: int
    available_emergency_beds: int
    specialties: List[str]
    trauma_level: int  # 1-5, 5 being highest
    equipment: List[str]
    is_accepting_patients: bool
    estimated_wait_time: int  # minutes

class Route(BaseModel):
    route_id: str
    ambulance_id: str
    start_location: Location
    end_location: Location
    waypoints: List[Location]
    total_distance: float  # kilometers
    estimated_duration: int  # minutes
    traffic_condition: TrafficCondition
    status: RouteStatus
    created_at: datetime
    updated_at: datetime
    alternative_routes: List[Dict[str, Any]] = []

class TrafficData(BaseModel):
    location: Location
    condition: TrafficCondition
    speed_kmh: float
    delay_minutes: int
    last_updated: datetime

class NavigationRequest(BaseModel):
    ambulance_id: str
    current_location: Location
    destination_type: str  # "hospital", "accident", "specific"
    destination_id: Optional[str] = None
    destination_location: Optional[Location] = None
    patient_condition: Optional[str] = None
    priority: str = "normal"  # low, normal, high, critical

# Mock data for demonstration
HOSPITALS_DATA = [
    {
        "hospital_id": "HOSP001",
        "name": "City General Hospital",
        "location": {"latitude": 40.7128, "longitude": -74.0060, "accuracy": 10.0},
        "hospital_type": "general",
        "emergency_capacity": 50,
        "current_emergency_patients": 35,
        "available_emergency_beds": 15,
        "specialties": ["emergency", "trauma", "cardiology"],
        "trauma_level": 3,
        "equipment": ["CT", "MRI", "OR", "ICU"],
        "is_accepting_patients": True,
        "estimated_wait_time": 15
    },
    {
        "hospital_id": "HOSP002",
        "name": "Trauma Center",
        "location": {"latitude": 40.7589, "longitude": -73.9851, "accuracy": 10.0},
        "hospital_type": "trauma",
        "emergency_capacity": 30,
        "current_emergency_patients": 25,
        "available_emergency_beds": 5,
        "specialties": ["trauma", "emergency", "surgery"],
        "trauma_level": 5,
        "equipment": ["CT", "MRI", "OR", "ICU", "Helipad"],
        "is_accepting_patients": True,
        "estimated_wait_time": 5
    },
    {
        "hospital_id": "HOSP003",
        "name": "Children's Hospital",
        "location": {"latitude": 40.7505, "longitude": -73.9934, "accuracy": 10.0},
        "hospital_type": "pediatric",
        "emergency_capacity": 25,
        "current_emergency_patients": 20,
        "available_emergency_beds": 5,
        "specialties": ["pediatrics", "emergency", "neonatology"],
        "trauma_level": 2,
        "equipment": ["CT", "MRI", "PICU"],
        "is_accepting_patients": True,
        "estimated_wait_time": 10
    },
    {
        "hospital_id": "HOSP004",
        "name": "Heart Institute",
        "location": {"latitude": 40.7282, "longitude": -73.9942, "accuracy": 10.0},
        "hospital_type": "cardiac",
        "emergency_capacity": 20,
        "current_emergency_patients": 18,
        "available_emergency_beds": 2,
        "specialties": ["cardiology", "cardiac_surgery", "emergency"],
        "trauma_level": 1,
        "equipment": ["Cath Lab", "OR", "ICU"],
        "is_accepting_patients": False,
        "estimated_wait_time": 45
    }
]

# In-memory storage
hospitals = {hosp["hospital_id"]: Hospital(**hosp) for hosp in HOSPITALS_DATA}
routes: Dict[str, Route] = {}
traffic_data: List[TrafficData] = []

def calculate_distance(loc1: Location, loc2: Location) -> float:
    """Calculate distance between two locations in kilometers"""
    return geodesic(
        (loc1.latitude, loc1.longitude),
        (loc2.latitude, loc2.longitude)
    ).kilometers

def get_traffic_condition(location: Location) -> TrafficCondition:
    """Get traffic condition for a location (mock implementation)"""
    # In real implementation, integrate with traffic APIs like Google Maps, HERE, etc.
    conditions = [TrafficCondition.LIGHT, TrafficCondition.MODERATE, TrafficCondition.HEAVY, TrafficCondition.CONGESTED]
    weights = [0.3, 0.4, 0.2, 0.1]  # Probability weights
    
    return random.choices(conditions, weights=weights)[0]

def calculate_route_duration(distance_km: float, traffic_condition: TrafficCondition) -> int:
    """Calculate route duration based on distance and traffic"""
    base_speed_kmh = {
        TrafficCondition.LIGHT: 50,
        TrafficCondition.MODERATE: 35,
        TrafficCondition.HEAVY: 20,
        TrafficCondition.CONGESTED: 10
    }
    
    speed = base_speed_kmh[traffic_condition]
    duration_hours = distance_km / speed
    return int(duration_hours * 60)  # Convert to minutes

def find_optimal_hospital(
    current_location: Location,
    patient_condition: Optional[str] = None,
    priority: str = "normal"
) -> Hospital:
    """Find the optimal hospital based on various factors"""
    
    suitable_hospitals = []
    
    for hospital in hospitals.values():
        # Check if hospital is accepting patients
        if not hospital.is_accepting_patients:
            continue
        
        # Calculate distance
        distance = calculate_distance(current_location, hospital.location)
        
        # Calculate score based on multiple factors
        score = 0
        
        # Distance factor (closer is better)
        distance_score = max(0, 100 - (distance * 2))  # Max 100 points
        score += distance_score * 0.3
        
        # Capacity factor (more available beds is better)
        capacity_ratio = hospital.available_emergency_beds / hospital.emergency_capacity
        capacity_score = capacity_ratio * 100
        score += capacity_score * 0.2
        
        # Wait time factor (shorter wait is better)
        wait_score = max(0, 100 - hospital.estimated_wait_time)
        score += wait_score * 0.2
        
        # Trauma level factor (higher level is better for severe cases)
        trauma_score = hospital.trauma_level * 20
        score += trauma_score * 0.1
        
        # Specialties factor
        if patient_condition:
            condition_lower = patient_condition.lower()
            specialty_score = 0
            for specialty in hospital.specialties:
                if condition_lower in specialty or specialty in condition_lower:
                    specialty_score += 20
            score += specialty_score * 0.2
        
        # Priority factor
        if priority == "critical":
            score += 50  # Boost score for critical cases
        elif priority == "high":
            score += 25
        
        suitable_hospitals.append({
            "hospital": hospital,
            "score": score,
            "distance": distance
        })
    
    # Sort by score (descending) and return the best option
    suitable_hospitals.sort(key=lambda x: x["score"], reverse=True)
    
    if suitable_hospitals:
        return suitable_hospitals[0]["hospital"]
    else:
        # Fallback to closest hospital
        closest_hospital = min(hospitals.values(), 
                             key=lambda h: calculate_distance(current_location, h.location))
        return closest_hospital

def generate_route_waypoints(start: Location, end: Location, num_waypoints: int = 3) -> List[Location]:
    """Generate waypoints for a route (simplified implementation)"""
    waypoints = []
    
    # Simple linear interpolation between start and end
    for i in range(1, num_waypoints + 1):
        ratio = i / (num_waypoints + 1)
        lat = start.latitude + (end.latitude - start.latitude) * ratio
        lng = start.longitude + (end.longitude - start.longitude) * ratio
        
        waypoint = Location(
            latitude=round(lat, 6),
            longitude=round(lng, 6),
            accuracy=10.0
        )
        waypoints.append(waypoint)
    
    return waypoints

def calculate_alternative_routes(start: Location, end: Location) -> List[Dict[str, Any]]:
    """Calculate alternative routes (mock implementation)"""
    # In real implementation, use routing APIs like Google Maps, OpenRouteService, etc.
    
    base_distance = calculate_distance(start, end)
    base_duration = calculate_route_duration(base_distance, TrafficCondition.MODERATE)
    
    alternatives = []
    
    # Route 1: Highway route (faster but longer)
    highway_distance = base_distance * 1.2
    highway_duration = int(base_duration * 0.8)  # 20% faster
    alternatives.append({
        "name": "Highway Route",
        "distance_km": round(highway_distance, 2),
        "duration_minutes": highway_duration,
        "traffic_condition": "moderate",
        "description": "Uses major highways for faster travel"
    })
    
    # Route 2: City route (shorter but slower)
    city_distance = base_distance * 0.9
    city_duration = int(base_duration * 1.3)  # 30% slower
    alternatives.append({
        "name": "City Route",
        "distance_km": round(city_distance, 2),
        "duration_minutes": city_duration,
        "traffic_condition": "heavy",
        "description": "Uses city streets, shorter distance"
    })
    
    # Route 3: Emergency route (fastest but requires special permissions)
    emergency_distance = base_distance * 1.1
    emergency_duration = int(base_duration * 0.6)  # 40% faster
    alternatives.append({
        "name": "Emergency Route",
        "distance_km": round(emergency_distance, 2),
        "duration_minutes": emergency_duration,
        "traffic_condition": "light",
        "description": "Emergency vehicle priority route"
    })
    
    return alternatives

# API Endpoints
@navigation_app.get("/")
async def root():
    """Root endpoint"""
    return {
        "module": "Smart Ambulance Navigation",
        "version": "1.0.0",
        "status": "operational",
        "total_hospitals": len(hospitals),
        "active_routes": len([r for r in routes.values() if r.status == RouteStatus.IN_PROGRESS]),
        "available_hospitals": len([h for h in hospitals.values() if h.is_accepting_patients])
    }

@navigation_app.post("/calculate-route")
async def calculate_route(request: NavigationRequest):
    """Calculate optimal route for ambulance"""
    try:
        # Determine destination
        if request.destination_type == "hospital":
            if request.destination_id:
                destination_hospital = hospitals.get(request.destination_id)
                if not destination_hospital:
                    raise HTTPException(status_code=404, detail="Hospital not found")
            else:
                destination_hospital = find_optimal_hospital(
                    request.current_location,
                    request.patient_condition,
                    request.priority
                )
            
            destination = destination_hospital.location
            destination_name = destination_hospital.name
        elif request.destination_type == "accident" and request.destination_location:
            destination = request.destination_location
            destination_name = "Accident Location"
        elif request.destination_type == "specific" and request.destination_location:
            destination = request.destination_location
            destination_name = "Specific Location"
        else:
            raise HTTPException(status_code=400, detail="Invalid destination specification")
        
        # Calculate route details
        distance = calculate_distance(request.current_location, destination)
        traffic_condition = get_traffic_condition(request.current_location)
        duration = calculate_route_duration(distance, traffic_condition)
        
        # Generate waypoints
        waypoints = generate_route_waypoints(request.current_location, destination)
        
        # Calculate alternative routes
        alternatives = calculate_alternative_routes(request.current_location, destination)
        
        # Create route
        route = Route(
            route_id=str(uuid.uuid4()),
            ambulance_id=request.ambulance_id,
            start_location=request.current_location,
            end_location=destination,
            waypoints=waypoints,
            total_distance=round(distance, 2),
            estimated_duration=duration,
            traffic_condition=traffic_condition,
            status=RouteStatus.READY,
            created_at=datetime.now(),
            updated_at=datetime.now(),
            alternative_routes=alternatives
        )
        
        routes[route.route_id] = route
        
        return {
            "route": route,
            "destination_name": destination_name,
            "hospital_info": destination_hospital.dict() if request.destination_type == "hospital" else None
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Route calculation failed: {str(e)}")

@navigation_app.get("/hospitals")
async def get_hospitals(hospital_type: Optional[HospitalType] = None):
    """Get all hospitals, optionally filtered by type"""
    if hospital_type:
        filtered_hospitals = [h for h in hospitals.values() if h.hospital_type == hospital_type]
    else:
        filtered_hospitals = list(hospitals.values())
    
    return {
        "hospitals": filtered_hospitals,
        "total_count": len(filtered_hospitals)
    }

@navigation_app.get("/hospitals/{hospital_id}")
async def get_hospital(hospital_id: str):
    """Get specific hospital information"""
    if hospital_id not in hospitals:
        raise HTTPException(status_code=404, detail="Hospital not found")
    
    return hospitals[hospital_id]

@navigation_app.get("/routes")
async def get_routes(ambulance_id: Optional[str] = None, status: Optional[RouteStatus] = None):
    """Get all routes, optionally filtered by ambulance or status"""
    filtered_routes = list(routes.values())
    
    if ambulance_id:
        filtered_routes = [r for r in filtered_routes if r.ambulance_id == ambulance_id]
    
    if status:
        filtered_routes = [r for r in filtered_routes if r.status == status]
    
    return {
        "routes": filtered_routes,
        "total_count": len(filtered_routes)
    }

@navigation_app.get("/routes/{route_id}")
async def get_route(route_id: str):
    """Get specific route information"""
    if route_id not in routes:
        raise HTTPException(status_code=404, detail="Route not found")
    
    return routes[route_id]

@navigation_app.post("/routes/{route_id}/start")
async def start_route(route_id: str):
    """Start a route"""
    if route_id not in routes:
        raise HTTPException(status_code=404, detail="Route not found")
    
    route = routes[route_id]
    if route.status != RouteStatus.READY:
        raise HTTPException(status_code=400, detail="Route is not ready to start")
    
    route.status = RouteStatus.IN_PROGRESS
    route.updated_at = datetime.now()
    
    return {"message": "Route started successfully", "route": route}

@navigation_app.post("/routes/{route_id}/complete")
async def complete_route(route_id: str):
    """Mark route as completed"""
    if route_id not in routes:
        raise HTTPException(status_code=404, detail="Route not found")
    
    route = routes[route_id]
    route.status = RouteStatus.COMPLETED
    route.updated_at = datetime.now()
    
    return {"message": "Route completed successfully", "route": route}

@navigation_app.post("/routes/{route_id}/cancel")
async def cancel_route(route_id: str):
    """Cancel a route"""
    if route_id not in routes:
        raise HTTPException(status_code=404, detail="Route not found")
    
    route = routes[route_id]
    route.status = RouteStatus.CANCELLED
    route.updated_at = datetime.now()
    
    return {"message": "Route cancelled successfully", "route": route}

@navigation_app.get("/traffic")
async def get_traffic_data():
    """Get current traffic data"""
    return {
        "traffic_data": traffic_data,
        "total_locations": len(traffic_data)
    }

@navigation_app.post("/traffic/update")
async def update_traffic_data(traffic_update: TrafficData):
    """Update traffic data for a location"""
    # Remove existing data for this location
    traffic_data[:] = [t for t in traffic_data if 
                      not (abs(t.location.latitude - traffic_update.location.latitude) < 0.001 and
                           abs(t.location.longitude - traffic_update.location.longitude) < 0.001)]
    
    # Add new data
    traffic_data.append(traffic_update)
    
    return {"message": "Traffic data updated successfully"}

@navigation_app.get("/nearest-hospitals")
async def get_nearest_hospitals(
    latitude: float,
    longitude: float,
    max_distance_km: float = 50.0,
    hospital_type: Optional[HospitalType] = None
):
    """Get nearest hospitals to a location"""
    location = Location(latitude=latitude, longitude=longitude)
    
    hospital_distances = []
    for hospital in hospitals.values():
        if hospital_type and hospital.hospital_type != hospital_type:
            continue
        
        distance = calculate_distance(location, hospital.location)
        if distance <= max_distance_km:
            hospital_distances.append({
                "hospital": hospital,
                "distance_km": round(distance, 2),
                "eta_minutes": calculate_route_duration(distance, get_traffic_condition(location))
            })
    
    # Sort by distance
    hospital_distances.sort(key=lambda x: x["distance_km"])
    
    return {
        "hospitals": hospital_distances,
        "total_found": len(hospital_distances)
    }

@navigation_app.get("/route-optimization")
async def optimize_route(route_id: str):
    """Optimize an existing route based on current traffic conditions"""
    if route_id not in routes:
        raise HTTPException(status_code=404, detail="Route not found")
    
    route = routes[route_id]
    
    # Recalculate with current traffic conditions
    current_traffic = get_traffic_condition(route.start_location)
    new_duration = calculate_route_duration(route.total_distance, current_traffic)
    
    # Update route
    route.traffic_condition = current_traffic
    route.estimated_duration = new_duration
    route.updated_at = datetime.now()
    
    # Recalculate alternatives
    route.alternative_routes = calculate_alternative_routes(route.start_location, route.end_location)
    
    return {
        "message": "Route optimized successfully",
        "route": route,
        "optimization_details": {
            "previous_duration": route.estimated_duration,
            "new_duration": new_duration,
            "traffic_condition": current_traffic
        }
    }





