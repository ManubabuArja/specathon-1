import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Heart, AlertTriangle, Users, Target, Pill, RefreshCcw, Footprints, Clock, Watch, PhoneCall } from 'lucide-react';

const api = {
  base: '/api/monitoring',
  dashboard: () => fetch('/api/monitoring/dashboard').then(r => r.json()),
  vitals: (patientId) => fetch(`/api/monitoring/vital-signs/${encodeURIComponent(patientId)}?hours=24`).then(r => r.json()),
  goals: (patientId) => fetch(`/api/monitoring/patients/${encodeURIComponent(patientId)}/goals`).then(r => r.json()),
  meds: (patientId) => fetch(`/api/monitoring/patients/${encodeURIComponent(patientId)}/medications`).then(r => r.json()),
  runReminders: () => fetch('/api/monitoring/jobs/run-reminders', { method: 'POST' }).then(r => r.json()),
  getContact: async (patientId) => {
    const r = await fetch(`/api/monitoring/patients/${encodeURIComponent(patientId)}/contact`);
    const data = await r.json();
    if (!r.ok) throw new Error(data?.detail || 'Failed');
    return data;
  },
  setContact: async (patientId, phone) => {
    const r = await fetch(`/api/monitoring/patients/${encodeURIComponent(patientId)}/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: String(phone || '').trim() }) });
    const data = await r.json();
    if (!r.ok) throw new Error(data?.detail || data?.message || 'Failed');
    return data;
  },
  setContactFallback: async (patientId, phone) => {
    const encoded = encodeURIComponent(String(phone || '').trim());
    const r = await fetch(`/api/monitoring/patients/${encodeURIComponent(patientId)}/contact/set?phone=${encoded}`, { method: 'POST' });
    const data = await r.json();
    if (!r.ok) throw new Error(data?.detail || data?.message || 'Failed');
    return data;
  },
  simulateDrop: async (patientId) => {
    // try POST then GET
    let r = await fetch(`/api/monitoring/simulate/drop/${encodeURIComponent(patientId)}`, { method: 'POST' });
    if (!r.ok) {
      r = await fetch(`/api/monitoring/simulate/drop/${encodeURIComponent(patientId)}`, { method: 'GET' });
    }
    const data = await r.json();
    if (!r.ok) throw new Error(data?.detail || 'Failed');
    return data;
  }
};

const PatientMonitoringPage = () => {
  const [patientId, setPatientId] = useState('p1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dashboard, setDashboard] = useState(null);
  const [vitals, setVitals] = useState([]);
  const [goals, setGoals] = useState(null);
  const [meds, setMeds] = useState([]);
  const [phone, setPhone] = useState('');
  const [savingPhone, setSavingPhone] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [btSupported] = useState(typeof navigator !== 'undefined' && !!navigator.bluetooth);
  const [btConnecting, setBtConnecting] = useState(false);
  const [btConnected, setBtConnected] = useState(false);
  const [watchName, setWatchName] = useState('');
  const [latestHr, setLatestHr] = useState(null);
  const [latestSpo2, setLatestSpo2] = useState(null);
  const [lastSampleAt, setLastSampleAt] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState({ manufacturer: '', model: '', battery: null });
  const btRefs = React.useRef({ device: null, server: null, hrChar: null, spo2Char: null });

  const todaySteps = useMemo(() => {
    const today = new Date().toDateString();
    return vitals
      .filter(v => v.vital_type === 'steps_count' && new Date(v.timestamp).toDateString() === today)
      .reduce((sum, v) => sum + (Number(v.value) || 0), 0);
  }, [vitals]);

  const restingHr = useMemo(() => {
    const hrs = vitals.filter(v => v.vital_type === 'heart_rate').map(v => Number(v.value) || 0);
    if (!hrs.length) return null;
    return Math.round(hrs.reduce((a, b) => a + b, 0) / hrs.length);
  }, [vitals]);

  const latestSpO2 = useMemo(() => {
    const spo2s = vitals.filter(v => v.vital_type === 'oxygen_saturation');
    if (!spo2s.length) return null;
    return spo2s[spo2s.length - 1].value;
  }, [vitals]);

  const loadAll = async () => {
    try {
      setLoading(true);
      setError('');
      const [d, v, g, m, c] = await Promise.all([
        api.dashboard(),
        api.vitals(patientId),
        api.goals(patientId),
        api.meds(patientId),
        api.getContact(patientId).catch(() => ({ phone: '' }))
      ]);
      setDashboard(d);
      setVitals(v.vital_signs || []);
      setGoals(g);
      setMeds(m.medications || []);
      setPhone(c.phone || '+919703630025');
    } catch (e) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const postIngestion = async (metrics) => {
    try {
      const token = localStorage.getItem('INGEST_TOKEN') || 'dev-noisefit-token';
      await fetch('/api/monitoring/integrations/generic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_id: patientId, metrics, token })
      });
    } catch (e) {
      // swallow network errors for now
    }
  };

  const parseHeartRate = (value) => {
    // Heart Rate Measurement 0x2A37
    const data = new DataView(value.buffer);
    const flags = data.getUint8(0);
    const hr16 = flags & 0x01;
    let offset = 1;
    let hr = hr16 ? data.getUint16(offset, /*littleEndian=*/true) : data.getUint8(offset);
    // Sanity filter
    if (hr < 30 || hr > 230) return null;
    return hr;
  };

  const parseSpO2 = (value) => {
    // Pulse Oximeter Continuous Measurement (simplified best-effort)
    // Many watches use custom characteristics; if unavailable, we might not get SpO2.
    // Attempt to read first byte as SpO2 percentage for demo when present.
    const data = new DataView(value.buffer);
    const spo2 = data.getUint8(0);
    if (spo2 < 70 || spo2 > 100) return null;
    return spo2;
  };

  const connectWatch = async () => {
    if (!btSupported || btConnecting) return;
    try {
      setBtConnecting(true);
      // Some devices don’t advertise GATT services in filters; use acceptAllDevices with optionalServices
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          'heart_rate',        // 0x180D
          0x1822,              // Pulse Oximeter (if exposed)
          0x180A,              // Device Information
          0x180F               // Battery Service
        ]
      });
      btRefs.current.device = device;
      setWatchName(device.name || 'Bluetooth Device');

      device.addEventListener('gattserverdisconnected', () => {
        setBtConnected(false);
      });

      const server = await device.gatt.connect();
      btRefs.current.server = server;
      setBtConnected(true);

      // Optional: read Device Information & Battery (if available)
      try {
        const dis = await server.getPrimaryService(0x180A);
        const chars = await dis.getCharacteristics();
        let manufacturer = '', model = '';
        for (const ch of chars) {
          const uuid = ch.uuid.toLowerCase();
          if (uuid.includes('manufacturer_name_string')) {
            const v = await ch.readValue();
            manufacturer = new TextDecoder().decode(v.buffer).trim();
          } else if (uuid.includes('model_number_string')) {
            const v = await ch.readValue();
            model = new TextDecoder().decode(v.buffer).trim();
          }
        }
        setDeviceInfo((prev) => ({ ...prev, manufacturer, model }));
      } catch (_) {}

      try {
        const batt = await server.getPrimaryService(0x180F);
        const levelChar = await batt.getCharacteristic(0x2A19);
        const v = await levelChar.readValue();
        const lvl = v.getUint8(0);
        setDeviceInfo((prev) => ({ ...prev, battery: lvl }));
      } catch (_) {}

      // Heart Rate notifications
      try {
        const hrService = await server.getPrimaryService('heart_rate');
        const hrChar = await hrService.getCharacteristic('heart_rate_measurement');
        btRefs.current.hrChar = hrChar;
        await hrChar.startNotifications();
        hrChar.addEventListener('characteristicvaluechanged', (event) => {
          const hr = parseHeartRate(event.target.value);
          if (hr != null) {
            setLatestHr(hr);
            const ts = new Date().toISOString();
            setLastSampleAt(ts);
            setVitals((prev) => ([...prev, { vital_type: 'heart_rate', value: hr, unit: 'bpm', timestamp: ts }]));
            postIngestion({ hr });
          }
        });
      } catch (e) {
        // Heart rate not available
      }

      // Attempt Pulse Oximeter service 0x1822
      try {
        const spo2Service = await server.getPrimaryService(0x1822);
        // Try common characteristics (implementation-specific). If not present, skip.
        const chars = await spo2Service.getCharacteristics();
        for (const ch of chars) {
          try {
            await ch.startNotifications();
            ch.addEventListener('characteristicvaluechanged', (event) => {
              const spo2 = parseSpO2(event.target.value);
              if (spo2 != null) {
                setLatestSpo2(spo2);
                const ts = new Date().toISOString();
                setLastSampleAt(ts);
                setVitals((prev) => ([...prev, { vital_type: 'oxygen_saturation', value: spo2, unit: '%', timestamp: ts }]));
                postIngestion({ spo2 });
              }
            });
            btRefs.current.spo2Char = ch;
            break;
          } catch (_) {
            // try next characteristic
          }
        }
      } catch (_) {
        // SpO2 not available
      }
    } catch (e) {
      setError('Bluetooth connection failed or was cancelled');
    } finally {
      setBtConnecting(false);
    }
  };

  const disconnectWatch = async () => {
    try {
      if (btRefs.current?.device?.gatt?.connected) {
        await btRefs.current.device.gatt.disconnect();
      }
    } catch (_) {}
    setBtConnected(false);
  };

  const savePhone = async () => {
    try {
      setSavingPhone(true);
      setError('');
      try {
        await api.setContact(patientId, phone);
      } catch (e) {
        // fallback to query endpoint
        await api.setContactFallback(patientId, phone);
      }
      const c = await api.getContact(patientId);
      setPhone(c.phone || '');
    } catch (_) {
      setError('Failed to save phone');
    } finally {
      setSavingPhone(false);
    }
  };

  const triggerRapidDrop = async () => {
    try {
      setSimulating(true);
      setError('');
      await api.simulateDrop(patientId);
      // briefly poll vitals and dashboard so user sees updates
      setTimeout(async () => {
        try {
          const [v, d] = await Promise.all([
            api.vitals(patientId),
            api.dashboard()
          ]);
          setVitals(v.vital_signs || []);
          setDashboard(d);
        } catch (_) {}
      }, 2500);
    } catch (_) {
      setError('Failed to start simulation');
    } finally {
      setSimulating(false);
    }
  };

  const simulateSpo2Sample = async () => {
    const val = 95;
    const ts = new Date().toISOString();
    setVitals((prev) => ([...prev, { vital_type: 'oxygen_saturation', value: val, unit: '%', timestamp: ts }]));
    setLatestSpo2(val);
    setLastSampleAt(ts);
    await postIngestion({ spo2: val });
  };

  const simulateStepsIncrement = async () => {
    const increment = 500;
    const ts = new Date().toISOString();
    setVitals((prev) => ([...prev, { vital_type: 'steps_count', value: increment, unit: 'steps', timestamp: ts }]));
    await postIngestion({ steps: increment });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Real-time Patient Monitoring</h1>
              <p className="text-gray-600">IoT vitals, steps, goals and medication reminders</p>
            </div>
            <button
              onClick={loadAll}
              className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              <RefreshCcw className="h-4 w-4" />
              <span>Refresh</span>
            </button>
          </div>

          {/* Patient selector */}
          <div className="bg-white rounded-lg shadow p-4 mb-6">
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-1">Patient ID</label>
                <input
                  value={patientId}
                  onChange={e => setPatientId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="e.g., p1"
                />
              </div>
              <button
                onClick={loadAll}
                className="h-10 px-4 bg-gray-900 text-white rounded-lg"
              >Load</button>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="md:col-span-2">
                <label className="block text-sm text-gray-600 mb-1">Emergency Phone (SMS/Call)</label>
                <input
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="e.g., +91XXXXXXXXXX"
                />
              </div>
              <div className="flex items-end">
                <button onClick={savePhone} disabled={savingPhone} className={`w-full h-10 px-3 rounded-lg text-white ${savingPhone ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'}`}>
                  {savingPhone ? 'Saving…' : 'Save Phone'}
                </button>
              </div>
            </div>
            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-5">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm">Steps Today</span>
                <Footprints className="h-5 w-5 text-orange-600" />
              </div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{Math.round(todaySteps).toLocaleString()}</div>
              <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> last 24h
              </div>
            </div>
            <div className="bg-white rounded-lg shadow p-5">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm">Resting HR (avg)</span>
                <Heart className="h-5 w-5 text-red-600" />
              </div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{restingHr ?? '—'}<span className="text-base font-medium text-gray-500 ml-1">bpm</span></div>
            </div>
            <div className="bg-white rounded-lg shadow p-5">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm">Latest SpO₂</span>
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{latestSpO2 ?? '—'}<span className="text-base font-medium text-gray-500 ml-1">%</span></div>
            </div>
            <div className="bg-white rounded-lg shadow p-5">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 text-sm">Active Alerts</span>
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              </div>
              <div className="mt-2 text-3xl font-bold text-gray-900">{dashboard?.summary?.active_alerts ?? 0}</div>
            </div>
          </div>

          {/* Goals and Meds */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Watch via Bluetooth */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <Watch className="h-5 w-5 text-purple-600" />
                <h2 className="text-lg font-semibold text-gray-900">Watch via Bluetooth</h2>
              </div>
              {!btSupported && (
                <p className="text-sm text-gray-600">This browser does not support Web Bluetooth. Please use Chrome on desktop or a compatible browser.</p>
              )}
              {btSupported && (
                <>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-gray-500">Device</div>
                      <div className="font-semibold text-gray-900">{btConnected ? (watchName || 'Connected watch') : 'Not connected'}</div>
                    </div>
                    <div className={`px-2 py-1 rounded text-xs ${btConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                      {btConnected ? 'Connected' : 'Disconnected'}
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    {!btConnected ? (
                      <button
                        onClick={connectWatch}
                        disabled={btConnecting}
                        className={`px-4 py-2 rounded-lg text-white ${btConnecting ? 'bg-gray-400' : 'bg-purple-600 hover:bg-purple-700'}`}
                      >
                        {btConnecting ? 'Connecting…' : 'Connect Watch'}
                      </button>
                    ) : (
                      <button
                        onClick={disconnectWatch}
                        className="px-4 py-2 rounded-lg text-purple-700 bg-purple-100 hover:bg-purple-200"
                      >Disconnect</button>
                    )}
                    <button
                      onClick={triggerRapidDrop}
                      disabled={simulating}
                      className={`px-4 py-2 rounded-lg text-white ${simulating ? 'bg-gray-400' : 'bg-red-600 hover:bg-red-700'}`}
                    >
                      {simulating ? 'Simulating…' : 'Simulate Rapid Drop'}
                    </button>
                  </div>
                  <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 border rounded-lg">
                      <div className="text-xs text-gray-500">Live HR</div>
                      <div className="text-xl font-semibold text-gray-900">{latestHr ?? '—'}<span className="text-sm text-gray-500 ml-1">bpm</span></div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-xs text-gray-500">Live SpO₂</div>
                      <div className="text-xl font-semibold text-gray-900">{latestSpo2 ?? '—'}<span className="text-sm text-gray-500 ml-1">%</span></div>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <div className="text-xs text-gray-500">Last Sample</div>
                      <div className="text-xs font-medium text-gray-900">{lastSampleAt ? new Date(lastSampleAt).toLocaleTimeString() : '—'}</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button onClick={simulateSpo2Sample} className="px-3 py-2 rounded-lg text-blue-700 bg-blue-100 hover:bg-blue-200 text-sm">Add SpO₂ sample (95%)</button>
                    <button onClick={simulateStepsIncrement} className="px-3 py-2 rounded-lg text-orange-700 bg-orange-100 hover:bg-orange-200 text-sm">Add Steps (+500)</button>
                  </div>
                </>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="h-5 w-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">Patient Goals</h2>
              </div>
              {goals ? (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-500">Daily Steps Goal</div>
                    <div className="font-semibold">{goals.daily_steps_goal?.toLocaleString?.() ?? goals.daily_steps_goal}</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Min SpO₂</div>
                    <div className="font-semibold">{goals.min_spo2_percent}%</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Resting HR (min/max)</div>
                    <div className="font-semibold">{goals.min_resting_hr}-{goals.max_resting_hr} bpm</div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No goals found.</p>
              )}
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center gap-2 mb-4">
                <Pill className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-semibold text-gray-900">Medications</h2>
              </div>
              {meds?.length ? (
                <div className="space-y-3">
                  {meds.map(m => (
                    <div key={m.medication_id} className="p-3 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-gray-900">{m.name}</div>
                          <div className="text-sm text-gray-600">{m.dosage} • {m.frequency_per_day}x/day</div>
                        </div>
                        <div className="text-sm text-gray-500">{(m.times || []).join(', ')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No medications added.</p>
              )}
              <div className="mt-4">
                <button onClick={api.runReminders} className="text-sm text-blue-600 hover:text-blue-700">Trigger reminders</button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PatientMonitoringPage;
