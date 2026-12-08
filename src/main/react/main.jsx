import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import AuthForm from './login.jsx';
import FlowBuilder from './FlowBuilder';
import HousePanel from './HousePanel';
import DeviceForm from './DeviceForm';
import DevicesList from './DevicesList';
import SensorHistoryTab from './SensorHistoryTab';
import NetworkGraphTab from './NetworkGraphTab';
import ScenarioLogsTab from './ScenarioLogsTab';

import './App.css';
import {usePairingSocket} from "./usePairingSocker";
import PairingPanel from "./PairingPanel";

function Root() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState('flow'); // По умолчанию после входа открываем flow
  const [activeHouse, setActiveHouse] = useState(null);
  const [sensors, setSensors] = useState([]);
  const [actuators, setActuators] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(false);

  const pairing = usePairingSocket();

  const loadDevices = async () => {
    setDevicesLoading(true);
    try {
      const [sRes, aRes] = await Promise.all([
        fetch('/api/sensors/', { credentials: 'include' }),
        fetch('/api/actuators/', { credentials: 'include' }),
      ]);
      const sData = sRes.ok ? await sRes.json() : [];
      const aData = aRes.ok ? await aRes.json() : [];
      setSensors(Array.isArray(sData) ? sData : []);
      setActuators(Array.isArray(aData) ? aData : []);
    } catch (e) {
      console.error('Failed to load devices:', e);
    } finally {
      setDevicesLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && (view === 'deviceslist' || view === 'flow')) {
      loadDevices();
    }
  }, [view, isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated && view === 'devices') {
      pairing.refresh();
    }
  }, [view, isAuthenticated]);

  const handleAccept = async (pairingId, houseId) => {
    const ok = await pairing.accept(pairingId, houseId);
    if (ok) loadDevices();
    return ok;
  };

  // Если не авторизован — показываем только форму
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
        <AuthForm onLoginSuccess={() => setIsAuthenticated(true)} />
      </div>
    );
  }

  // Если авторизован — показываем интерфейс с табами
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Верхняя панель с табами */}
      <div style={{ display: 'flex', gap: 8, padding: '10px 20px', background: '#161922', borderBottom: '1px solid #2a2f3e' }}>
        <button className={`tab-btn ${view === 'flow' ? 'active' : ''}`} onClick={() => setView('flow')}>FlowBuilder</button>
        <button className={`tab-btn ${view === 'devices' ? 'active' : ''}`} onClick={() => setView('devices')}>Add Device</button>
        <button className={`tab-btn ${view === 'deviceslist' ? 'active' : ''}`} onClick={() => setView('deviceslist')}>All Devices</button>
        <button className={`tab-btn ${view === 'houses' ? 'active' : ''}`} onClick={() => setView('houses')}>Houses</button>
        <button className={`tab-btn ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}>Sensor History</button>
        <button className={`tab-btn ${view === 'network' ? 'active' : ''}`} onClick={() => setView('network')}> Network Graph</button>
        <button className={`tab-btn ${view === 'logs' ? 'active' : ''}`} onClick={() => setView('logs')}>logs</button>
        <div style={{ flex: 1 }} />
        <button className="tab-btn" onClick={loadDevices}>↻ Reload</button>
        <button className="tab-btn" onClick={() => setIsAuthenticated(false)}>Logout</button>
      </div>

      {/* Контент */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          {view === 'houses' && (
            <div style={{ maxWidth: 480, margin: '40px auto' }}>
            <HousePanel
              onHouseCreated={(h) => console.log('Created:', h)}
              onHouseSelected={(h) => setActiveHouse(h)}
            />
          </div>
        )}

        {view === 'devices' && (
            <div style={{ maxWidth: 900, margin: '40px auto' }}>
              <DeviceForm onCreated={() => loadDevices()} />
              <PairingPanel
                  requests={pairing.requests}
                  connected={pairing.connected}
                  onAccept={handleAccept}
                  onDecline={pairing.decline}
              />
            </div>
        )}

        {view === 'deviceslist' && <DevicesList />}
        {view === 'history' && <SensorHistoryTab />}
        {view === 'network' && <NetworkGraphTab />}
        {view === 'logs' && <ScenarioLogsTab />}
        {view === 'flow' && (
          <FlowBuilder
            sensors={sensors}
            actuators={actuators}
            loading={devicesLoading}
            scenarioMeta={{ name: activeHouse ? `Scenario in ${activeHouse.name}` : 'New scenario' }}
            onScenarioChange={(s) => console.log('Scenario:', s)}
          />
        )}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);