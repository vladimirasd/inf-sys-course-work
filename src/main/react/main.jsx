import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import AuthForm from './login.jsx';
import FlowBuilder from './FlowBuilder';
import HousePanel from './HousePanel';
import DeviceForm from './DeviceForm'; // Новый компонент
import './App.css';

// --- Mock data (для FlowBuilder, если бэк не отдаёт) ---
const TEST_SENSORS = [
  { id: 1, name: 'Temp Sensor',   jwt: 'jwt1', mqttTopic: 'home/temp',   houseId: 1, value: 22.5, storesLog: true,  online: true  },
  { id: 2, name: 'Humidity',      jwt: 'jwt2', mqttTopic: 'home/hum',    houseId: 1, value: 45,   storesLog: true,  online: true  },
];

const TEST_ACTUATORS = [
  { id: 1, name: 'Living Room Light', jwt: 'jwt5', mqttTopic: 'home/light1', houseId: 1, online: true  },
  { id: 2, name: 'AC Unit',           jwt: 'jwt6', mqttTopic: 'home/ac',     houseId: 1, online: true  },
];

function Root() {
  const [view, setView] = useState('login');
  const [activeHouse, setActiveHouse] = useState(null);

  return (
    <>
      <div style={{ position: 'fixed', bottom: 12, right: 12, zIndex: 9999, display: 'flex', gap: 8 }}>
        <button onClick={() => setView('login')}>Login</button>
        <button onClick={() => setView('houses')}>Houses</button>
        <button onClick={() => setView('devices')}>Devices</button>
        <button onClick={() => setView('flow')}>FlowBuilder</button>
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
        <div style={{ maxWidth: 600, margin: '40px auto' }}>
          <DeviceForm />
        </div>
      )}

      {view === 'flow' && (
        /* Убрали HousePanel, оставили только FlowBuilder на весь экран */
        <FlowBuilder
          sensors={TEST_SENSORS}
          actuators={TEST_ACTUATORS}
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