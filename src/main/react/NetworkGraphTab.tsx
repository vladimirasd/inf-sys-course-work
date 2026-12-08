import React, { useEffect, useState } from 'react';
import './App.css';

interface Sensor { id: number; name: string; }
interface Actuator { id: number; name: string; }
interface Scenario {
  id: number;
  name: string;
  active: boolean;
  conditions: { conditionSensors: { sensor: Sensor }[] }[];
  actions: { actionActuators: { actuator: Actuator }[] }[];
  tags: any[];
}

export default function NetworkGraphTab() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadScenarios = async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/scenarios/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(0),
      });
      if (!res.ok) throw new Error('Ошибка загрузки сценариев');
      const data = await res.json();
      setScenarios(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadScenarios(); }, []);

  // Действия
  const handleToggleActive = async (sc: Scenario) => {
    const action = sc.active ? 'deactivate' : 'activate';
    try {
      const res = await fetch(`/api/scenarios/${action}/${sc.id}`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!res.ok) throw new Error(`Ошибка ${action}`);
      setScenarios(prev => prev.map(s => s.id === sc.id ? { ...s, active: !s.active } : s));
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDelete = async (sc: Scenario) => {
    if (!window.confirm(`Удалить сценарий "${sc.name}"?`)) return;
    try {
      const res = await fetch(`/api/scenarios/${sc.id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Ошибка удаления');
      setScenarios(prev => prev.filter(s => s.id !== sc.id));
    } catch (e: any) {
      alert(e.message);
    }
  };

  // ⚡ ФОРСИРОВАНИЕ
  const handleForce = async (sc: Scenario) => {
    try {
      const res = await fetch('/api/scenarios/force', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(sc.id), // передаем ID в теле, как требует контроллер
      });
      if (!res.ok) throw new Error('Ошибка форсирования');
      alert(`Сценарий "${sc.name}" запущен принудительно!`);
    } catch (e: any) {
      alert(e.message);
    }
  };

  // --- СБОРКА ГРАФА ---
  const allSensors = Array.from(new Map(
    scenarios.flatMap(sc => sc.conditions?.flatMap(c => c.conditionSensors || []) || [])
      .filter(cs => cs.sensor)
      .map(cs => [cs.sensor.id, cs.sensor])
  ).values());

  const allActuators = Array.from(new Map(
    scenarios.flatMap(sc => sc.actions?.flatMap(a => a.actionActuators || []) || [])
      .filter(aa => aa.actuator)
      .map(aa => [aa.actuator.id, aa.actuator])
  ).values());

  const nodeHeight = 60;
  const gap = 20;
  const maxNodes = Math.max(allSensors.length, scenarios.length, allActuators.length, 1);
  const height = maxNodes * (nodeHeight + gap) + 100;
  const width = 1000;

  const sensorX = 150;
  const scenarioX = width / 2;
  const actuatorX = width - 150;

  const getY = (index: number, total: number) => {
    const spacing = height / (total + 1);
    return spacing * (index + 1);
  };

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto', color: '#e6e9ef' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>🕸️ Общая сеть сценариев</h2>
        <button 
          onClick={loadScenarios} 
          disabled={loading}
          style={{ padding: '8px 16px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 'bold', cursor: 'pointer' }}
        >
          {loading ? 'Загрузка...' : '↻ Обновить'}
        </button>
      </div>

      {error && <div className="error-box" style={{ marginBottom: 20 }}>{error}</div>}

      {scenarios.length === 0 && !loading && (
        <p style={{ color: '#8b93a7' }}>У вас еще нет сценариев.</p>
      )}

      {scenarios.length > 0 && (
        <div style={{ 
          position: 'relative', 
          width: '100%', 
          height: height, 
          background: '#0f1117', 
          border: '1px solid #2a2f3e', 
          borderRadius: 12,
          overflow: 'auto'
        }}>
          <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {/* Линии от Датчиков к Сценариям */}
            {scenarios.map((sc, scIdx) => {
              const scY = getY(scIdx, scenarios.length);
              const scSensors = sc.conditions?.flatMap(c => c.conditionSensors?.map(cs => cs.sensor)) || [];
              
              return scSensors.map(sensor => {
                if (!sensor) return null;
                const sIdx = allSensors.findIndex(s => s.id === sensor.id);
                if (sIdx === -1) return null;
                const sY = getY(sIdx, allSensors.length);

                return (
                  <path
                    key={`line-s-${sc.id}-${sensor.id}`}
                    d={`M ${sensorX + 60} ${sY} C ${sensorX + 160} ${sY}, ${scenarioX - 180} ${scY}, ${scenarioX - 80} ${scY}`}
                    stroke="#4ade80"
                    strokeWidth={2}
                    fill="none"
                    opacity={0.6}
                  />
                );
              });
            })}

            {/* Линии от Сценариев к Актуаторам */}
            {scenarios.map((sc, scIdx) => {
              const scY = getY(scIdx, scenarios.length);
              const scActuators = sc.actions?.flatMap(a => a.actionActuators?.map(aa => aa.actuator)) || [];
              
              return scActuators.map(actuator => {
                if (!actuator) return null;
                const aIdx = allActuators.findIndex(a => a.id === actuator.id);
                if (aIdx === -1) return null;
                const aY = getY(aIdx, allActuators.length);

                return (
                  <path
                    key={`line-a-${sc.id}-${actuator.id}`}
                    d={`M ${scenarioX + 80} ${scY} C ${scenarioX + 180} ${scY}, ${actuatorX - 160} ${aY}, ${actuatorX - 60} ${aY}`}
                    stroke="#f472b6"
                    strokeWidth={2}
                    fill="none"
                    opacity={0.6}
                  />
                );
              });
            })}
          </svg>

          {/* Датчики */}
          {allSensors.map((sensor, idx) => (
            <div key={`sensor-${sensor.id}`} style={{
              position: 'absolute', left: sensorX - 60, top: getY(idx, allSensors.length) - 20, width: 120, height: 40,
              background: '#1f2330', border: '1px solid #4ade80', borderRadius: 8,
              textAlign: 'center', fontSize: 12, color: '#fff', zIndex: 10,
              display: 'flex', flexDirection: 'column', justifyContent: 'center'
            }}>
              <div style={{ fontSize: 9, color: '#4ade80' }}>SENSOR</div>
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', padding: '0 4px' }}>{sensor.name}</div>
            </div>
          ))}

          {/* Сценарии */}
          {scenarios.map((sc, idx) => (
            <div key={`scenario-${sc.id}`} style={{
              position: 'absolute', left: scenarioX - 80, top: getY(idx, scenarios.length) - 45, width: 160, height: 90,
              background: '#1e2a44', border: sc.active ? '2px solid #60a5fa' : '2px solid #4b5563', borderRadius: 8,
              textAlign: 'center', fontSize: 13, color: '#fff', zIndex: 10, fontWeight: 'bold',
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              opacity: sc.active ? 1 : 0.6,
              transition: 'all 0.2s'
            }}>
              <div style={{ fontSize: 9, color: sc.active ? '#60a5fa' : '#6b7280', marginBottom: 2 }}>SCENARIO</div>
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', padding: '0 4px', fontSize: 12 }}>
                {sc.name && sc.name !== 'New scenario' ? sc.name : 'Без названия'}
              </div>
              
              {/* Кнопки управления */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginTop: 6 }}>
                <button onClick={() => handleToggleActive(sc)} title={sc.active ? 'Выключить' : 'Включить'}
                        style={{ background: sc.active ? '#f87171' : '#4ade80', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 10, cursor: 'pointer', color: '#000' }}>
                  {sc.active ? 'Off' : 'On'}
                </button>
                
                {/* ⚡ Кнопка форсирования */}
                <button onClick={() => handleForce(sc)} title="Форсировать запуск"
                        style={{ background: '#facc15', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 10, cursor: 'pointer', color: '#000' }}>
                  ⚡
                </button>

                <button onClick={() => handleDelete(sc)} title="Удалить"
                        style={{ background: '#ef4444', border: 'none', borderRadius: 4, padding: '2px 6px', fontSize: 10, cursor: 'pointer', color: '#fff' }}>
                  🗑
                </button>
              </div>
            </div>
          ))}

          {/* Актуаторы */}
          {allActuators.map((actuator, idx) => (
            <div key={`actuator-${actuator.id}`} style={{
              position: 'absolute', left: actuatorX - 60, top: getY(idx, allActuators.length) - 20, width: 120, height: 40,
              background: '#1f2330', border: '1px solid #f472b6', borderRadius: 8,
              textAlign: 'center', fontSize: 12, color: '#fff', zIndex: 10,
              display: 'flex', flexDirection: 'column', justifyContent: 'center'
            }}>
              <div style={{ fontSize: 9, color: '#f472b6' }}>ACTUATOR</div>
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', padding: '0 4px' }}>{actuator.name}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}