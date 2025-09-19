// Accident Detection Service
// Handles communication with the accident detection backend

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class AccidentDetectionService {
  
  // Start monitoring driving parameters
  async startMonitoring(location, speed = 0) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/monitor-driving`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: location.lat,
          longitude: location.lng,
          current_speed: speed,
          phone_acceleration: 0,
          heart_rate: 0,
          voice_stress: 0
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error starting monitoring:', error);
      throw error;
    }
  }

  // Simulate speed-based accident detection
  async simulateSpeedAccident(location, previousSpeed, currentSpeed) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/simulate-speed-accident`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: location.lat,
          longitude: location.lng,
          previous_speed: previousSpeed,
          current_speed: currentSpeed
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error simulating speed accident:', error);
      throw error;
    }
  }

  // Trigger panic button
  async triggerPanicButton(location) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/panic-button`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: location.lat,
          longitude: location.lng
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error triggering panic button:', error);
      throw error;
    }
  }

  // Get emergency contacts
  async getEmergencyContacts() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/emergency-contacts`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching emergency contacts:', error);
      throw error;
    }
  }

  // Get ambulance information
  async getAmbulances() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/ambulances`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching ambulances:', error);
      throw error;
    }
  }

  // Get accident history
  async getAccidents(status = null) {
    try {
      const url = status 
        ? `${API_BASE_URL}/api/accident/accidents?status=${status}`
        : `${API_BASE_URL}/api/accident/accidents`;
        
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching accidents:', error);
      throw error;
    }
  }

  // Update accident status
  async updateAccidentStatus(accidentId, newStatus) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/accidents/${accidentId}/update-status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ new_status: newStatus })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating accident status:', error);
      throw error;
    }
  }

  // Get system status
  async getSystemStatus() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching system status:', error);
      throw error;
    }
  }

  // Simulate traditional accident detection
  async simulateTraditionalAccident(location, severity = 'moderate') {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/simulate-accident`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          latitude: location.lat,
          longitude: location.lng,
          severity: severity
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error simulating traditional accident:', error);
      throw error;
    }
  }

  // Send emergency alert to contacts
  async sendEmergencyAlert(accidentData, contacts) {
    try {
      // In a real implementation, this would integrate with SMS/email services
      const alertData = {
        accident_id: accidentData.accident_id,
        location: accidentData.location,
        severity: accidentData.severity,
        timestamp: new Date().toISOString(),
        contacts: contacts,
        message: `Emergency Alert: Accident detected at ${accidentData.location.latitude}, ${accidentData.location.longitude}. Severity: ${accidentData.severity}`
      };

      // Simulate sending alerts
      console.log('Sending emergency alerts:', alertData);
      
      // In production, integrate with:
      // - Twilio for SMS
      // - SendGrid for email
      // - Push notification services
      
      return { success: true, alertData };
    } catch (error) {
      console.error('Error sending emergency alert:', error);
      throw error;
    }
  }

  // Get location from browser
  async getCurrentLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        }
      );
    });
  }

  // Vehicle Registration
  async registerVehicle(vehicleData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/register-vehicle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vehicleData)
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error registering vehicle:', error);
      throw error;
    }
  }

  async getVehicles() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/vehicles`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      throw error;
    }
  }

  async getVehicle(registrationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/vehicles/${registrationId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching vehicle:', error);
      throw error;
    }
  }

  // Monitoring Sessions
  async startMonitoring(registrationId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/start-monitoring`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ registration_id: registrationId })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error starting monitoring:', error);
      throw error;
    }
  }

  async updateLocation(sessionId, locationData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/update-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          ...locationData
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating location:', error);
      throw error;
    }
  }

  async stopMonitoring(sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/stop-monitoring`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_id: sessionId })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error stopping monitoring:', error);
      throw error;
    }
  }

  async getMonitoringSessions() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/monitoring-sessions`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching monitoring sessions:', error);
      throw error;
    }
  }

  // Speed Drop Simulation
  async simulateSpeedDrop(sessionId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accident/simulate-speed-drop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_id: sessionId })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error simulating speed drop:', error);
      throw error;
    }
  }

  // Validate accident detection data
  validateAccidentData(data) {
    const required = ['location', 'current_speed', 'previous_speed'];
    const missing = required.filter(field => !data[field]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(', ')}`);
    }
    
    if (data.location && (!data.location.lat || !data.location.lng)) {
      throw new Error('Invalid location data');
    }
    
    if (typeof data.current_speed !== 'number' || data.current_speed < 0) {
      throw new Error('Invalid current speed');
    }
    
    if (typeof data.previous_speed !== 'number' || data.previous_speed < 0) {
      throw new Error('Invalid previous speed');
    }
    
    return true;
  }
}

export default new AccidentDetectionService();
