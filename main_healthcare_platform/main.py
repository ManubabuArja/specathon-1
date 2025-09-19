"""
Main Healthcare Platform
Integrates all healthcare modules into a unified platform
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import HTMLResponse
import uvicorn
import os
from contextlib import asynccontextmanager

# Import all modules (import FastAPI apps from each module's app.py)
from modules.flood_prediction.app import flood_app
from modules.ai_health_analysis.app import health_app
from modules.patient_monitoring.app import monitoring_app
from modules.accident_detection.app import accident_app
from modules.ambulance_navigation.app import navigation_app
from modules.additional_features.app import additional_app

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("🏥 Starting Healthcare Platform...")
    print("📊 Initializing all modules...")
    yield
    # Shutdown
    print("🛑 Shutting down Healthcare Platform...")

def create_main_app() -> FastAPI:
    """Create the main FastAPI application with all modules"""
    
    app = FastAPI(
        title="Comprehensive Healthcare Platform",
        description="Multi-module healthcare platform with AI analysis, flood prediction, monitoring, and emergency response",
        version="1.0.0",
        lifespan=lifespan
    )
    
    # CORS middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    
    # Mount all module applications
    app.mount("/api/flood", flood_app, name="flood_prediction")
    app.mount("/api/health", health_app, name="ai_health_analysis")
    app.mount("/api/monitoring", monitoring_app, name="patient_monitoring")
    app.mount("/api/accident", accident_app, name="accident_detection")
    app.mount("/api/ambulance", navigation_app, name="ambulance_navigation")
    app.mount("/api/features", additional_app, name="additional_features")
    
    # Serve static files only if frontend build exists
    frontend_build_index = os.path.join("frontend", "build", "index.html")
    frontend_static_dir = os.path.join("frontend", "build", "static")
    if os.path.exists(frontend_static_dir):
        app.mount("/static", StaticFiles(directory=frontend_static_dir), name="static")

    @app.get("/", response_class=HTMLResponse)
    async def read_root():
        """Serve the main React application if built, else a simple status page"""
        if os.path.exists(frontend_build_index):
            with open(frontend_build_index, "r") as f:
                return HTMLResponse(content=f.read())
        # Dev fallback when CRA dev server is used
        return HTMLResponse(
            content=(
                "<html><body><h1>Comprehensive Healthcare Platform API</h1>"
                "<p>Frontend dev server running on http://localhost:3000</p>"
                "<p>API docs: <a href=\"/docs\">/docs</a></p>"
                "</body></html>"
            )
        )
    
    @app.get("/api/status")
    async def get_platform_status():
        """Get overall platform status"""
        return {
            "status": "operational",
            "platform": "Comprehensive Healthcare Platform",
            "version": "1.0.0",
            "modules": {
                "flood_prediction": "active",
                "ai_health_analysis": "active", 
                "patient_monitoring": "active",
                "accident_detection": "active",
                "ambulance_navigation": "active",
                "additional_features": "active"
            },
            "features": [
                "Flood prediction and hospital readiness",
                "AI-powered medical report analysis",
                "Real-time patient monitoring",
                "Accident detection and emergency alerts",
                "Smart ambulance navigation",
                "Telemedicine and additional healthcare features"
            ]
        }
    
    @app.get("/api/modules")
    async def get_available_modules():
        """Get information about all available modules"""
        return {
            "modules": [
                {
                    "id": "flood_prediction",
                    "name": "Flood Prediction & Hospital Readiness",
                    "description": "Real-time flood risk assessment and hospital resource planning",
                    "endpoint": "/api/flood",
                    "features": [
                        "Weather data integration",
                        "Flood risk assessment",
                        "Hospital resource allocation",
                        "Emergency preparedness protocols"
                    ]
                },
                {
                    "id": "ai_health_analysis", 
                    "name": "AI-Powered Medical Analysis",
                    "description": "Comprehensive medical report analysis and interpretation",
                    "endpoint": "/api/health",
                    "features": [
                        "Laboratory report analysis",
                        "Imaging report interpretation", 
                        "Cardiac test analysis",
                        "Pulmonary function analysis",
                        "Neurology report processing",
                        "General medical report analysis"
                    ]
                },
                {
                    "id": "patient_monitoring",
                    "name": "Real-time Patient Monitoring",
                    "description": "IoT-based patient monitoring and alert systems",
                    "endpoint": "/api/monitoring",
                    "features": [
                        "Vital signs monitoring",
                        "IoT device integration",
                        "Real-time alerts",
                        "Historical data analysis"
                    ]
                },
                {
                    "id": "accident_detection",
                    "name": "Accident Detection & Emergency Response",
                    "description": "Automatic accident detection and instant emergency alerts",
                    "endpoint": "/api/accident",
                    "features": [
                        "Automatic accident detection",
                        "GPS-based emergency location",
                        "Instant ambulance alerts",
                        "Emergency contact integration"
                    ]
                },
                {
                    "id": "ambulance_navigation",
                    "name": "Smart Ambulance Navigation",
                    "description": "Intelligent ambulance routing and hospital selection",
                    "endpoint": "/api/ambulance",
                    "features": [
                        "Real-time traffic analysis",
                        "Hospital availability checking",
                        "Optimal route calculation",
                        "ETA predictions"
                    ]
                },
                {
                    "id": "additional_features",
                    "name": "Additional Healthcare Features",
                    "description": "Telemedicine, appointments, and additional healthcare services",
                    "endpoint": "/api/features",
                    "features": [
                        "Telemedicine integration",
                        "Appointment scheduling",
                        "Medical records management",
                        "Prescription tracking",
                        "Health analytics dashboard"
                    ]
                }
            ]
        }
    
    return app

# Create the main application
app = create_main_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    )
