import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './App.css';

interface HistoryPoint {
  recordTime: number;
  value: number;
}

export default function SensorHistoryTab() {
  const [sensorId, setSensorId] = useState<string>('');
  const [data, setData] = useState<HistoryPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sensorId.trim()) return;

    setLoading(true);
    setError(null);
    setData([]);

    try {
      // Получаем данные за последние 30 дней (по умолчанию на бэкенде)
      const res = await fetch(`/api/sensors/${sensorId}/history`, {
        credentials: 'include',
      });

      if (res.status === 401 || res.status === 403) throw new Error('Нет доступа к этому сенсору');
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Ошибка ${res.status}`);
      }

      const rawData = await res.json();
      
      // Форматируем время для графика
      const formatted = rawData.map((d: any) => ({
        recordTime: d.recordTime || d.record_time, // на случай разных имен полей
        value: d.value,
      }));

      if (formatted.length === 0) {
        setError('За последний месяц нет данных для этого сенсора');
      } else {
        setData(formatted);
      }
    } catch (err: any) {
      setError(err.message || 'Не удалось загрузить историю');
    } finally {
      setLoading(false);
    }
  };

  // Форматирование даты для подсказки (Tooltip) и оси X
  const formatXAxis = (tickItem: number) => {
    return new Date(tickItem * 1000).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
  };

  const formatTooltipLabel = (label: number) => {
    return new Date(label * 1000).toLocaleString('ru-RU');
  };

  return (
    <div style={{ maxWidth: 1000, margin: '40px auto', color: '#e6e9ef' }}>
      <h2>📈 История сенсора</h2>
      
      <form onSubmit={fetchHistory} style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' }}>
        <input
          type="number"
          placeholder="Введите ID сенсора"
          value={sensorId}
          onChange={(e) => setSensorId(e.target.value)}
          style={{ padding: '10px 16px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff', width: 200 }}
        />
        <button 
          type="submit" 
          disabled={loading || !sensorId}
          style={{ padding: '10px 24px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 'bold', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Загрузка...' : 'Построить график'}
        </button>
      </form>

      {error && <div className="error-box" style={{ marginBottom: 20 }}>{error}</div>}

      {data.length > 0 && (
        <div style={{ background: '#161922', border: '1px solid #2a2f3e', borderRadius: 12, padding: '24px 24px 12px 12px', height: 500 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2f3e" vertical={false} />
              <XAxis 
                dataKey="recordTime" 
                stroke="#8b93a7" 
                tickFormatter={formatXAxis}
                tick={{ fontSize: 12 }}
                minTickGap={30}
              />
              <YAxis 
                stroke="#8b93a7" 
                tick={{ fontSize: 12 }}
                domain={['auto', 'auto']}
              />
              <Tooltip 
                contentStyle={{ background: '#1f2330', border: '1px solid #3a4257', borderRadius: 8, color: '#fff' }}
                labelFormatter={formatTooltipLabel}
                formatter={(value: number) => [`${value}`, 'Значение']}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke="#4ade80" 
                strokeWidth={2} 
                dot={false}
                activeDot={{ r: 6, fill: '#4ade80' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}