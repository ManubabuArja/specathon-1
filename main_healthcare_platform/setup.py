#!/usr/bin/env python3
"""
Setup script for the Comprehensive Healthcare Platform
"""

import os
import sys
import subprocess
import platform

def run_command(command, cwd=None):
    """Run a command and return success status"""
    try:
        result = subprocess.run(command, shell=True, cwd=cwd, check=True, capture_output=True, text=True)
        print(f"✅ {command}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ {command}")
        print(f"Error: {e.stderr}")
        return False

def check_python_version():
    """Check if Python version is 3.10+"""
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 10):
        print("❌ Python 3.10+ is required")
        print(f"Current version: {version.major}.{version.minor}.{version.micro}")
        return False
    print(f"✅ Python {version.major}.{version.minor}.{version.micro}")
    return True

def check_node_version():
    """Check if Node.js is installed"""
    try:
        result = subprocess.run(["node", "--version"], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"✅ Node.js {result.stdout.strip()}")
            return True
    except FileNotFoundError:
        pass
    
    print("❌ Node.js is not installed or not in PATH")
    print("Please install Node.js 16+ from https://nodejs.org/")
    return False

def setup_backend():
    """Setup Python backend"""
    print("\n🔧 Setting up backend...")
    
    # Install Python dependencies
    if not run_command("pip install -r requirements.txt"):
        return False
    
    # Create .env file if it doesn't exist
    env_file = ".env"
    if not os.path.exists(env_file):
        with open(env_file, "w") as f:
            f.write("""# Healthcare Platform Environment Variables
PORT=8000
DEBUG=True
DATABASE_URL=sqlite:///./healthcare.db
REDIS_URL=redis://localhost:6379
SECRET_KEY=your-secret-key-here
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Module-specific settings
FLOOD_PREDICTION_API_KEY=your-weather-api-key
HEALTH_ANALYSIS_MODEL_PATH=./models
PATIENT_MONITORING_DEVICE_TIMEOUT=30
ACCIDENT_DETECTION_SENSITIVITY=0.7
AMBULANCE_NAVIGATION_TRAFFIC_API_KEY=your-traffic-api-key
""")
        print("✅ Created .env file")
    
    return True

def setup_frontend():
    """Setup React frontend"""
    print("\n🔧 Setting up frontend...")
    
    # Change to frontend directory
    frontend_dir = "frontend"
    if not os.path.exists(frontend_dir):
        print(f"❌ Frontend directory not found: {frontend_dir}")
        return False
    
    # Install Node.js dependencies
    if not run_command("npm install", cwd=frontend_dir):
        return False
    
    # Create .env file for frontend
    env_file = os.path.join(frontend_dir, ".env")
    if not os.path.exists(env_file):
        with open(env_file, "w") as f:
            f.write("""# Frontend Environment Variables
REACT_APP_API_URL=http://localhost:8000/api
REACT_APP_USE_MOCK_DATA=false
REACT_APP_WEBSOCKET_URL=ws://localhost:8000/ws
""")
        print("✅ Created frontend .env file")
    
    return True

def create_directories():
    """Create necessary directories"""
    print("\n📁 Creating directories...")
    
    directories = [
        "logs",
        "data",
        "models",
        "uploads",
        "frontend/build"
    ]
    
    for directory in directories:
        os.makedirs(directory, exist_ok=True)
        print(f"✅ Created directory: {directory}")

def main():
    """Main setup function"""
    print("🏥 Comprehensive Healthcare Platform Setup")
    print("=" * 50)
    
    # Check system requirements
    if not check_python_version():
        sys.exit(1)
    
    if not check_node_version():
        sys.exit(1)
    
    # Create directories
    create_directories()
    
    # Setup backend
    if not setup_backend():
        print("\n❌ Backend setup failed")
        sys.exit(1)
    
    # Setup frontend
    if not setup_frontend():
        print("\n❌ Frontend setup failed")
        sys.exit(1)
    
    print("\n🎉 Setup completed successfully!")
    print("\n📋 Next steps:")
    print("1. Update the .env file with your API keys and configuration")
    print("2. Start the backend: python main.py")
    print("3. Start the frontend: cd frontend && npm start")
    print("4. Open http://localhost:3000 in your browser")
    print("\n📚 Documentation:")
    print("- Backend API: http://localhost:8000/docs")
    print("- Module APIs: http://localhost:8000/api/{module}/")
    print("\n🔧 Available modules:")
    print("- Flood Prediction: /api/flood/")
    print("- Health Analysis: /api/health/")
    print("- Patient Monitoring: /api/monitoring/")
    print("- Accident Detection: /api/accident/")
    print("- Ambulance Navigation: /api/ambulance/")
    print("- Additional Features: /api/features/")

if __name__ == "__main__":
    main()





