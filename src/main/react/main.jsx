import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import AuthForm from './login.jsx';
import FlowBuilder from './flowbuilder.tsx';
import './App.css';

// --- Mock data for testing ---
const TEST_SENSORS = [
  { id: 1, name: 'Temp Sensor',   jwt: 'jwt1', mqttTopic: 'home/temp',   houseId: 1, value: 22.5, storesLog: true,  online: true  },
  { id: 2, name: 'Humidity',      jwt: 'jwt2', mqttTopic: 'home/hum',    houseId: 1, value: 45,   storesLog: true,  online: true  },
  { id: 3, name: 'Motion',        jwt: 'jwt3', mqttTopic: 'home/motion', houseId: 1, value: 1,    storesLog: false, online: true  },
  { id: 4, name: 'Light Level',   jwt: 'jwt4', mqttTopic: 'home/light',  houseId: 1, value: 300,  storesLog: true,  online: false }, // offline example
];

const TEST_ACTUATORS = [
  { id: 1, name: 'Living Room Light', jwt: 'jwt5', mqttTopic: 'home/light1', houseId: 1, online: true  },
  { id: 2, name: 'AC Unit',           jwt: 'jwt6', mqttTopic: 'home/ac',     houseId: 1, online: true  },
  { id: 3, name: 'Alarm',             jwt: 'jwt7', mqttTopic: 'home/alarm',  houseId: 1, online: false },
];

// --- Very simple view switcher (no router needed) ---
function Root() {
  const [view, setView] = useState('login');

  // Replace this with your real auth check
  const isAuthenticated = true; // ← set from your auth state

  return (
    <>
      {/* Debug toggle — remove once you have a router */}
      <div style={{
        position: 'fixed', bottom: 12, right: 12, zIndex: 9999,
        display: 'flex', gap: 8,
      }}>
        <button onClick={() => setView('login')}>Login</button>
        <button onClick={() => setView('flow')}>FlowBuilder</button>
      </div>

      {view === 'login' && <AuthForm />}
      {view === 'flow' && (
        <FlowBuilder
          sensors={TEST_SENSORS}
          actuators={TEST_ACTUATORS}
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