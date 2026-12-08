import React, { useEffect, useState } from 'react';
import './App.css';

interface Scenario {
  id: number;
  name: string;
}

interface ScenarioLog {
  id: number;
  scenario: Scenario;
  timestamp: number;
}

export default function ScenarioLogsTab() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState<number | ''>('');
  const [logs, setLogs] = useState<ScenarioLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Загружаем список сценариев для выпадающего списка
  useEffect(() => {
    fetch('/api/scenarios/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(0), // 0 = получить все
    })
      .then(r => r.ok ? r.json() : [])
      .then(data => setScenarios(Array.isArray(data) ? data : []))
      .catch(() => setScenarios([]));
  }, []);

  // Загружаем логи при выборе сценария
  const loadLogs = async () => {
    if (!selectedScenarioId) return;
    setLoading(true); setError(null);
    try {
      const res = await fetch(`/api/scenarios/log/${selectedScenarioId}`, {
        credentials: 'include',
      });
      
      if (!res.ok) throw new Error('Ошибка загрузки логов');
      
      const data = await res.json();
      // Сортируем логи от новых к старым (по убыванию timestamp)
      const sortedData = (Array.isArray(data) ? data : []).sort(
        (a, b) => b.timestamp - a.timestamp
      );
      setLogs(sortedData);
    } catch (e: any) {
      setError(e.message);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLogs(); }, [selectedScenarioId]);

  // Форматирование времени (если timestamp в секундах, умножаем на 1000)
  const formatDate = (ts: number) => {
    // Проверяем, в секундах или миллисекундах пришел timestamp
    const ms = ts > 1000000000000 ? ts : ts * 1000; 
    return new Date(ms).toLocaleString('ru-RU');
  };

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: '0 auto', color: '#e6e9ef' }}>
      <h2>📜 Логи сценариев</h2>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' }}>
        <select
          value={selectedScenarioId}
          onChange={(e) => setSelectedScenarioId(e.target.value ? Number(e.target.value) : '')}
          style={{ padding: '10px 16px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff', width: 300 }}
        >
          <option value="">-- Выберите сценарий --</option>
          {scenarios.map(s => (
            <option key={s.id} value={s.id}>
              {s.name || `Сценарий #${s.id}`}
            </option>
          ))}
        </select>

        <button
          onClick={loadLogs}
          disabled={loading || !selectedScenarioId}
          style={{ padding: '10px 24px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 'bold', cursor: 'pointer' }}
        >
          {loading ? 'Загрузка...' : '↻ Обновить'}
        </button>
      </div>

      {error && <div className="error-box" style={{ marginBottom: 20 }}>{error}</div>}

      {!loading && selectedScenarioId && logs.length === 0 && !error && (
        <p style={{ color: '#8b93a7' }}>Для этого сценария пока нет логов.</p>
      )}

      {logs.length > 0 && (
        <table className="device-table" style={{ width: '100%', borderCollapse: 'collapse', background: '#161922', borderRadius: 12, overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: '#1f2330', color: '#8b93a7', textAlign: 'left', fontSize: 12 }}>
              <th style={{ padding: 12 }}>ID Лога</th>
              <th style={{ padding: 12 }}>Сценарий</th>
              <th style={{ padding: 12 }}>Время срабатывания</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id} style={{ borderTop: '1px solid #2a2f3e', fontSize: 13 }}>
                <td style={{ padding: 12, color: '#8b93a7' }}>#{log.id}</td>
                <td style={{ padding: 12 }}>
                  {log.scenario?.name || `Сценарий #${log.scenario?.id || selectedScenarioId}`}
                </td>
                <td style={{ padding: 12, color: '#4ade80' }}>
                  {formatDate(log.timestamp)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}