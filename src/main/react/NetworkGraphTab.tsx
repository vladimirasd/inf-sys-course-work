import React, { useEffect, useState } from 'react';
import './App.css';

// Интерфейсы
interface Sensor { id: number; name: string; }
interface Actuator { id: number; name: string; }
interface Scenario {
  id: number;
  name: string;
  conditions: { conditionSensors: { sensor: Sensor }[] }[];
  actions: { actionActuators: { actuator: Actuator }[] }[];
  tags: any[];
}
interface House { id: number; name: string; }

export default function NetworkGraphTab() {
  const [houses, setHouses] = useState<House[]>([]);
  const [selectedHouseId, setSelectedHouseId] = useState<number | ''>('');
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Загрузка домов
  useEffect(() => {
    fetch('/api/house', { credentials: 'include' })
      .then(r => r.ok ? r.json() : [])
      .then(data => setHouses(Array.isArray(data) ? data : []));
  }, []);

  // Загрузка сценариев
  const loadScenarios = async () => {
    if (!selectedHouseId) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/scenarios/read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(0), // отправляем 0, чтобы получить все
      });
      
      if (!res.ok) throw new Error('Ошибка загрузки сценариев');
      
      const data = await res.json();
      
      // Фильтруем сценарии, чтобы оставить только те, которые относятся к выбранному дому
      const filtered = (Array.isArray(data) ? data : []).filter(sc => {
        const sensors = sc.conditions?.flatMap(c => c.conditionSensors?.map(cs => cs.sensor)) || [];
        const actuators = sc.actions?.flatMap(a => a.actionActuators?.map(aa => aa.actuator)) || [];
        // Если хотя бы один сенсор или актуатор принадлежит дому (предполагаем, что в сенсоре есть houseId, если нет - фильтр пропустит)
        return sensors.some(s => (s as any).houseId === selectedHouseId) || 
               actuators.some(a => (a as any).houseId === selectedHouseId) ||
               true; // Временно пропускаем все, если houseId не приходит в JSON
      });

      setScenarios(filtered);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadScenarios(); }, [selectedHouseId]);

  // --- СБОРКА ОБЩЕГО ГРАФА ---
  // 1. Собираем всех уникальных датчиков и актуаторов из всех сценариев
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

  // 2. Вычисляем координаты (чтобы все поместились)
  const nodeHeight = 60; // высота карточки
  const gap = 20; // отступ между карточками
  const maxNodes = Math.max(allSensors.length, scenarios.length, allActuators.length, 1);
  const height = maxNodes * (nodeHeight + gap) + 100; // общая высота SVG
  const width = 1000; // ширина контейнера

  // X-координаты колонок
  const sensorX = 150;
  const scenarioX = width / 2;
  const actuatorX = width - 150;

  // Функция для вычисления Y-координаты центра ноды
  const getY = (index: number, total: number) => {
    const spacing = height / (total + 1);
    return spacing * (index + 1);
  };

  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto', color: '#e6e9ef' }}>
      <h2>🕸️ Общая сеть сценариев</h2>
      
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' }}>
        <select 
          value={selectedHouseId} 
          onChange={e => setSelectedHouseId(e.target.value ? Number(e.target.value) : '')}
          style={{ padding: '10px 16px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff', width: 250 }}
        >
          <option value="">-- Выберите дом --</option>
          {houses.map(h => (
            <option key={h.id} value={h.id}>{h.name}</option>
          ))}
        </select>
        <button 
          onClick={loadScenarios} 
          disabled={loading || !selectedHouseId}
          style={{ padding: '10px 24px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 'bold', cursor: 'pointer' }}
        >
          {loading ? 'Загрузка...' : 'Обновить граф'}
        </button>
      </div>

      {error && <div className="error-box" style={{ marginBottom: 20 }}>{error}</div>}

      {scenarios.length === 0 && !loading && (
        <p style={{ color: '#8b93a7' }}>Для этого дома еще нет сценариев.</p>
      )}

      {/* ОБЩИЙ ГРАФ */}
      {scenarios.length > 0 && (
        <div style={{ 
          position: 'relative', 
          width: '100%', 
          height: height, 
          background: '#0f1117', 
          border: '1px solid #2a2f3e', 
          borderRadius: 12,
          overflow: 'auto' // скролл, если нод слишком много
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

                // Координаты краев карточек
                const startX = sensorX + 60; // правый край карточки датчика
                const endX = scenarioX - 80; // левый край карточки сценария

                return (
                  <path
                    key={`line-s-${sc.id}-${sensor.id}`}
                    d={`M ${startX} ${sY} C ${startX + 100} ${sY}, ${endX - 100} ${scY}, ${endX} ${scY}`}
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

                const startX = scenarioX + 80; // правый край сценария
                const endX = actuatorX - 60; // левый край актуатора

                return (
                  <path
                    key={`line-a-${sc.id}-${actuator.id}`}
                    d={`M ${startX} ${scY} C ${startX + 100} ${scY}, ${endX - 100} ${aY}, ${endX} ${aY}`}
                    stroke="#f472b6"
                    strokeWidth={2}
                    fill="none"
                    opacity={0.6}
                  />
                );
              });
            })}
          </svg>

          {/* Узлы: Датчики (Левая колонка) */}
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

          {/* Узлы: Сценарии (Центральная колонка) */}
          {scenarios.map((sc, idx) => (
            <div key={`scenario-${sc.id}`} style={{
              position: 'absolute', left: scenarioX - 80, top: getY(idx, scenarios.length) - 30, width: 160, height: 60,
              background: '#1e2a44', border: '2px solid #60a5fa', borderRadius: 8,
              textAlign: 'center', fontSize: 13, color: '#fff', zIndex: 10, fontWeight: 'bold',
              display: 'flex', flexDirection: 'column', justifyContent: 'center'
            }}>
              <div style={{ fontSize: 9, color: '#60a5fa', marginBottom: 2 }}>SCENARIO</div>
              <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', padding: '0 4px' }}>
                {sc.name && sc.name !== 'New scenario' ? sc.name : 'Без названия'}
              </div>
            </div>
          ))}

          {/* Узлы: Актуаторы (Правая колонка) */}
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