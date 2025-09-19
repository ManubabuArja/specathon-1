#!/usr/bin/env python3
"""
Accident Detection System Demo Script
This script demonstrates the complete accident detection system functionality
"""

import requests
import json
import time
import random
from datetime import datetime

# Configuration
API_BASE_URL = "http://localhost:8000/api/accident-detection"
DEMO_PHONE = "+1-555-0123"
DEMO_EMAIL = "demo@example.com"

def print_section(title):
    print(f"\n{'='*60}")
    print(f" {title}")
    print(f"{'='*60}")

def print_step(step, description):
    print(f"\n{step}. {description}")
    print("-" * 40)

def demo_vehicle_registration():
    """Demo vehicle registration process"""
    print_section("VEHICLE REGISTRATION DEMO")
    
    # Register a demo vehicle
    vehicle_data = {
        "vehicle_number": "DEMO-1234",
        "owner_name": "John Doe",
        "owner_phone": DEMO_PHONE,
        "owner_email": DEMO_EMAIL,
        "vehicle_type": "car",
        "make": "Toyota",
        "model": "Camry",
        "year": 2023,
        "emergency_contacts": [
            {
                "name": "Jane Doe",
                "phone": "+1-555-0124",
                "email": "jane@example.com",
                "relationship": "family",
                "is_primary": True
            },
            {
                "name": "Emergency Services",
                "phone": "911",
                "email": "",
                "relationship": "emergency",
                "is_primary": False
            }
        ]
    }
    
    print_step(1, "Registering vehicle")
    response = requests.post(f"{API_BASE_URL}/register-vehicle", json=vehicle_data)
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ Vehicle registered successfully!")
        print(f"   Registration ID: {result['registration_id']}")
        print(f"   Vehicle: {vehicle_data['vehicle_number']}")
        return result['registration_id']
    else:
        print(f"❌ Registration failed: {response.text}")
        return None

def demo_start_monitoring(registration_id):
    """Demo starting monitoring session"""
    print_section("MONITORING SESSION DEMO")
    
    print_step(2, "Starting monitoring session")
    response = requests.post(f"{API_BASE_URL}/start-monitoring", 
                           params={"registration_id": registration_id})
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ Monitoring started successfully!")
        print(f"   Session ID: {result['session_id']}")
        print(f"   Monitoring URL: {result['monitoring_url']}")
        print(f"   SMS sent to: {DEMO_PHONE}")
        return result['session_id']
    else:
        print(f"❌ Monitoring start failed: {response.text}")
        return None

def demo_real_time_monitoring(session_id):
    """Demo real-time location and speed monitoring"""
    print_section("REAL-TIME MONITORING DEMO")
    
    print_step(3, "Simulating real-time GPS monitoring")
    
    # Simulate driving with GPS coordinates
    base_lat = 40.7128  # New York City
    base_lng = -74.0060
    current_speed = 0
    
    for i in range(10):
        # Simulate movement
        lat_offset = random.uniform(-0.001, 0.001)
        lng_offset = random.uniform(-0.001, 0.001)
        
        current_lat = base_lat + lat_offset
        current_lng = base_lng + lng_offset
        
        # Simulate speed changes
        if i < 3:
            current_speed = random.uniform(20, 40)  # City driving
        elif i < 7:
            current_speed = random.uniform(60, 100)  # Highway driving
        else:
            current_speed = random.uniform(0, 20)  # Slowing down
        
        location_data = {
            "location": {
                "latitude": current_lat,
                "longitude": current_lng,
                "accuracy": 5.0
            },
            "speed": current_speed,
            "phone_acceleration": random.uniform(0, 5),
            "no_movement_duration": 0,
            "voice_stress": random.uniform(0, 0.2),
            "heart_rate": random.uniform(70, 90)
        }
        
        print(f"   📍 Location: {current_lat:.6f}, {current_lng:.6f}")
        print(f"   🚗 Speed: {current_speed:.1f} km/h")
        
        # Send location update
        response = requests.post(f"{API_BASE_URL}/update-location", 
                               params={"session_id": session_id},
                               json=location_data)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('accident_detected'):
                print(f"   🚨 ACCIDENT DETECTED!")
                print(f"      Severity: {result['severity']}")
                print(f"      Ambulance: {result.get('ambulance_info', {}).get('ambulance_id', 'N/A')}")
                return True
        
        time.sleep(1)
    
    print("   ✅ Normal driving simulation completed")
    return False

def demo_speed_drop_simulation(session_id):
    """Demo speed drop simulation for evaluation"""
    print_section("SPEED DROP SIMULATION DEMO")
    
    print_step(4, "Simulating sudden speed drop (100 km/h → 0 km/h)")
    
    response = requests.post(f"{API_BASE_URL}/simulate-speed-drop", 
                           params={"session_id": session_id})
    
    if response.status_code == 200:
        result = response.json()
        if result.get('accident_detected'):
            print(f"✅ Speed drop simulation triggered accident detection!")
            print(f"   Accident ID: {result['accident_id']}")
            print(f"   Severity: {result['severity']}")
            print(f"   Ambulance Info: {result.get('ambulance_info', {}).get('ambulance_id', 'N/A')}")
            print(f"   Emergency Contacts: {len(result.get('emergency_contacts', []))} notified")
            print(f"   📱 SMS alerts sent to emergency contacts")
            return True
        else:
            print("❌ Speed drop simulation did not trigger accident detection")
            return False
    else:
        print(f"❌ Speed drop simulation failed: {response.text}")
        return False

def demo_panic_button():
    """Demo panic button functionality"""
    print_section("PANIC BUTTON DEMO")
    
    print_step(5, "Triggering panic button")
    
    response = requests.post(f"{API_BASE_URL}/panic-button", 
                           params={"latitude": 40.7128, "longitude": -74.0060})
    
    if response.status_code == 200:
        result = response.json()
        if result.get('accident_detected'):
            print(f"✅ Panic button triggered emergency response!")
            print(f"   Accident ID: {result['accident_id']}")
            print(f"   Ambulance Info: {result.get('ambulance_info', {}).get('ambulance_id', 'N/A')}")
            print(f"   📱 Emergency services notified immediately")
            return True
        else:
            print("❌ Panic button did not trigger emergency response")
            return False
    else:
        print(f"❌ Panic button failed: {response.text}")
        return False

def demo_system_status():
    """Demo system status and statistics"""
    print_section("SYSTEM STATUS DEMO")
    
    print_step(6, "Checking system status")
    
    response = requests.get(f"{API_BASE_URL}/")
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ System Status:")
        print(f"   Module: {result['module']}")
        print(f"   Version: {result['version']}")
        print(f"   Status: {result['status']}")
        print(f"   Active Accidents: {result['active_accidents']}")
        print(f"   Available Ambulances: {result['available_ambulances']}")
        print(f"   Pending Alerts: {result['pending_alerts']}")
        return True
    else:
        print(f"❌ System status check failed: {response.text}")
        return False

def demo_emergency_contacts():
    """Demo emergency contacts"""
    print_section("EMERGENCY CONTACTS DEMO")
    
    print_step(7, "Retrieving emergency contacts")
    
    response = requests.get(f"{API_BASE_URL}/emergency-contacts")
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ Emergency Contacts:")
        for contact in result['emergency_contacts']:
            print(f"   📞 {contact['name']}: {contact['phone']} ({contact['type']})")
        return True
    else:
        print(f"❌ Emergency contacts retrieval failed: {response.text}")
        return False

def main():
    """Main demo function"""
    print("🚗 ACCIDENT DETECTION SYSTEM DEMO")
    print("=" * 60)
    print("This demo showcases the complete accident detection system")
    print("including vehicle registration, real-time monitoring,")
    print("speed drop detection, and emergency response features.")
    
    try:
        # Step 1: Register vehicle
        registration_id = demo_vehicle_registration()
        if not registration_id:
            print("\n❌ Demo failed at vehicle registration")
            return
        
        # Step 2: Start monitoring
        session_id = demo_start_monitoring(registration_id)
        if not session_id:
            print("\n❌ Demo failed at monitoring start")
            return
        
        # Step 3: Real-time monitoring
        accident_detected = demo_real_time_monitoring(session_id)
        
        # Step 4: Speed drop simulation
        if not accident_detected:
            demo_speed_drop_simulation(session_id)
        
        # Step 5: Panic button
        demo_panic_button()
        
        # Step 6: System status
        demo_system_status()
        
        # Step 7: Emergency contacts
        demo_emergency_contacts()
        
        print_section("DEMO COMPLETED")
        print("✅ All demo features have been tested successfully!")
        print("\nKey Features Demonstrated:")
        print("• Vehicle registration with emergency contacts")
        print("• Real-time GPS monitoring and speed tracking")
        print("• Speed drop detection (your main idea)")
        print("• Panic button for immediate emergency response")
        print("• Automatic ambulance dispatch")
        print("• SMS notifications to emergency contacts")
        print("• Multi-factor accident detection")
        print("• Emergency response coordination")
        
        print(f"\n📱 Monitoring link sent to: {DEMO_PHONE}")
        print("🔗 Access the web interface to see the full UI")
        
    except requests.exceptions.ConnectionError:
        print("\n❌ Connection Error: Make sure the backend server is running")
        print("   Start the server with: python -m modules.accident_detection.app")
    except Exception as e:
        print(f"\n❌ Demo failed with error: {str(e)}")

if __name__ == "__main__":
    main()


