#!/usr/bin/env python3
"""
Run script for the Comprehensive Healthcare Platform
"""

import os
import sys
import subprocess
import time
import threading
import signal
import webbrowser
from pathlib import Path

def run_backend():
    """Run the backend server"""
    print("🚀 Starting backend server...")
    try:
        subprocess.run([sys.executable, "main.py"], check=True)
    except KeyboardInterrupt:
        print("\n🛑 Backend server stopped")
    except Exception as e:
        print(f"❌ Backend error: {e}")

def run_frontend():
    """Run the frontend development server"""
    print("🚀 Starting frontend server...")
    frontend_dir = Path("frontend")
    if not frontend_dir.exists():
        print("❌ Frontend directory not found")
        return
    
    try:
        # On Windows, npm is invoked via npm.cmd
        npm_executable = "npm.cmd" if os.name == "nt" else "npm"
        subprocess.run([npm_executable, "start"], cwd=frontend_dir, check=True)
    except KeyboardInterrupt:
        print("\n🛑 Frontend server stopped")
    except Exception as e:
        print(f"❌ Frontend error: {e}")

def open_browser():
    """Open browser after a delay"""
    time.sleep(5)
    try:
        webbrowser.open("http://localhost:3000")
    except:
        pass

def signal_handler(sig, frame):
    """Handle Ctrl+C gracefully"""
    print("\n🛑 Shutting down servers...")
    sys.exit(0)

def main():
    """Main run function"""
    print("🏥 Comprehensive Healthcare Platform")
    print("=" * 50)
    
    # Check if setup has been run
    if not os.path.exists("requirements.txt"):
        print("❌ Please run setup.py first")
        sys.exit(1)
    
    if not os.path.exists("frontend/package.json"):
        print("❌ Frontend not found. Please run setup.py first")
        sys.exit(1)
    
    # Set up signal handler
    signal.signal(signal.SIGINT, signal_handler)
    
    # Start backend in a separate thread
    backend_thread = threading.Thread(target=run_backend, daemon=True)
    backend_thread.start()
    
    # Wait a moment for backend to start
    time.sleep(2)
    
    # Start browser opening in a separate thread
    browser_thread = threading.Thread(target=open_browser, daemon=True)
    browser_thread.start()
    
    # Start frontend (this will block)
    run_frontend()

if __name__ == "__main__":
    main()
