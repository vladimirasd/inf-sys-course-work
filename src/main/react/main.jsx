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
import TagsTab from './TagsTab';

import { NotificationProvider, useNotifications } from './NotificationContext';

import './App.css';
import { usePairingSocket } from "./usePairingSocker";
import PairingPanel from "./PairingPanel";

// Компонент, который рендерит всплывашки (он должен быть внутри провайдера)
function GlobalToasts() {
  const { notifications } = useNotifications();
  if (notifications.length === 0) return null;

  return (
    <div style={{
      position: 'fixed', top: 20, right: 20, zIndex: 99999,
      display: 'flex', flexDirection: 'column', gap: 10
    }}>
      {notifications.map(n => (
        <div key={n.id} style={{
          background: '#1f2330', borderLeft: '4px solid #60a5fa',
          padding: '12px 16px', borderRadius: 6, color: '#fff',
          boxShadow: '0 4px 12px rgba(0,0,0,0.5)', minWidth: 250, maxWidth: 400
        }}>
          {n.text}
        </div>
      ))}
    </div>
  );
}

function Root() {

  const [activeHouse, setActiveHouse] = useState(null);
  const [sensors, setSensors] = useState([]);
  const [actuators, setActuators] = useState([]);
  const [devicesLoading, setDevicesLoading] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => !!localStorage.getItem('username')
  );
  const [view, setView] = useState('flow');
  const pairing = usePairingSocket(isAuthenticated);
  
  const handleLogout = () => {
    localStorage.removeItem('username');
    setIsAuthenticated(false);
  };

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

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' }}>
        <AuthForm onLoginSuccess={() => setIsAuthenticated(true)} />
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Глобальные всплывающие уведомления */}
      <GlobalToasts />

      {/* Верхняя панель с табами */}
      <div style={{ display: 'flex', gap: 8, padding: '10px 20px', background: '#161922', borderBottom: '1px solid #2a2f3e' }}>
        <button className={`tab-btn ${view === 'flow' ? 'active' : ''}`} onClick={() => setView('flow')}>Конструктор</button>
        <button className={`tab-btn ${view === 'devices' ? 'active' : ''}`} onClick={() => setView('devices')}>Добавить устройство</button>
        <button className={`tab-btn ${view === 'deviceslist' ? 'active' : ''}`} onClick={() => setView('deviceslist')}>Все устройства</button>
        <button className={`tab-btn ${view === 'houses' ? 'active' : ''}`} onClick={() => setView('houses')}>Дома</button>
        <button className={`tab-btn ${view === 'history' ? 'active' : ''}`} onClick={() => setView('history')}>Логи сенсоров</button>
        <button className={`tab-btn ${view === 'network' ? 'active' : ''}`} onClick={() => setView('network')}> Граф сценариев</button>
        <button className={`tab-btn ${view === 'logs' ? 'active' : ''}`} onClick={() => setView('logs')}>Логи</button>
        <button className={`tab-btn ${view === 'tags' ? 'active' : ''}`} onClick={() => setView('tags')}>Теги</button>
        <div style={{ flex: 1 }} />
        <button className="tab-btn" onClick={loadDevices}>↻ Обновить</button>
        <button className="tab-btn" onClick={handleLogout}>Выйти</button>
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
        {view === 'tags' && <TagsTab />}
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
    <NotificationProvider>
      <Root />
    </NotificationProvider>
  </React.StrictMode>
);