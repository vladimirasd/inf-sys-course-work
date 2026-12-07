import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import AuthForm from './login.jsx';
import FlowBuilder from './FlowBuilder';
import HousePanel from './HousePanel';
import DeviceForm from './DeviceForm';
import DevicesList from './DevicesList';
import './App.css';

function Root() {
  const [view, setView] = useState('login');
  const [activeHouse, setActiveHouse] = useState(null);
  const [sensors, setSensors] = useState([]);
  const [actuators, setActuators] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(false);

  // Загрузка устройств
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

  // Загружаем устройства сразу при загрузке и при переходе на devices/flow
  useEffect(() => {
    if (view === 'deviceslist' || view === 'flow') {
      loadDevices();
    }
  }, [view]);

  return (
    <>
      <div style={{ position: 'fixed', bottom: 12, right: 12, zIndex: 9999, display: 'flex', gap: 8 }}>
        <button onClick={() => setView('login')}>Login</button>
        <button onClick={() => setView('houses')}>Houses</button>
        <button onClick={() => setView('devices')}>Add Device</button>
        <button onClick={() => setView('deviceslist')}>All Devices</button>
        <button onClick={() => setView('flow')}>FlowBuilder</button>
        <button onClick={loadDevices}>↻ Reload</button>
      </div>

      {view === 'login' && <AuthForm />}

      {view === 'houses' && (
        <div style={{ maxWidth: 480, margin: '40px auto' }}>
          <HousePanel
            onHouseCreated={(h) => console.log('Created:', h)}
            onHouseSelected={(h) => setActiveHouse(h)}
          />
        </div>
      )}

      {view === 'devices' && (
        <div style={{ maxWidth: 700, margin: '40px auto' }}>
          <DeviceForm onCreated={() => loadDevices()} />
        </div>
      )}

      {view === 'deviceslist' && <DevicesList />}

      {view === 'flow' && (
        <FlowBuilder
          sensors={sensors}
          actuators={actuators}
          loading={devicesLoading}
          scenarioMeta={{ name: activeHouse ? `Scenario in ${activeHouse.name}` : 'New scenario' }}
          onScenarioChange={(s) => console.log('Scenario:', s)}
        />
      )}
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
);