import React, { useEffect, useState } from 'react';
import './App.css';

export interface House {
  id: number;
  name: string;
  userId: number;
}

interface DeviceFormProps {
  onCreated?: (type: 'sensor' | 'actuator', device: any) => void;
}

export default function DeviceForm({ onCreated }: DeviceFormProps) {
  const [houses, setHouses] = useState<House[]>([]);
  const [type, setType] = useState<'sensor' | 'actuator'>('sensor');
  const [name, setName] = useState('');
  const [houseId, setHouseId] = useState<number | ''>('');
  const [storesLog, setStoresLog] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/house', { credentials: 'include' })
      .then(res => res.json())
      .then(data => setHouses(data))
      .catch(err => console.error('Failed to load houses', err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || houseId === '') {
      setError('Заполните название и выберите дом');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const endpoint = type === 'sensor' ? '/api/sensors/create' : '/api/actuators/create';

      const payload: any = {
        name: name.trim(),
        houseId: Number(houseId),
      };
      if (type === 'sensor') {
        payload.storesLog = storesLog;
      }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.status === 401 || res.status === 403) {
        throw new Error('Требуется вход в систему');
      }
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `${res.status} ${res.statusText}`);
      }

      const created = await res.json();
      
      setSuccess(`${type === 'sensor' ? 'Датчик' : 'Актуатор'} "${created.name}" успешно создан!`);
      setName('');
      onCreated?.(type, created);
      
    } catch (e: any) {
      setError(e.message ?? 'Ошибка при создании устройства');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="device-form-container" style={{ padding: 20, background: '#161922', borderRadius: 12, border: '1px solid #2a2f3e' }}>
      <h2 style={{ marginTop: 0, fontSize: 18, color: '#e6e9ef' }}>Добавить устройство</h2>
      
      {error && <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>}
      {success && <div style={{ background: '#1e3a2e', color: '#4ade80', padding: 10, borderRadius: 6, marginBottom: 16, fontSize: 13 }}>{success}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        
        {/* Выбор типа */}
        <div style={{ display: 'flex', gap: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#e6e9ef' }}>
            <input type="radio" value="sensor" checked={type === 'sensor'} onChange={() => setType('sensor')} />
            📡 Сенсор
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#e6e9ef' }}>
            <input type="radio" value="actuator" checked={type === 'actuator'} onChange={() => setType('actuator')} />
            ⚙️ Актуатор
          </label>
        </div>

        {/* Название */}
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 }}>Название</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={type === 'sensor' ? 'Например: Temp Sensor' : 'Например: Living Room Light'}
            style={{ width: '100%', padding: '8px 12px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff' }}
          />
        </div>

        {/* Выбор дома */}
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 }}>Дом</label>
          <select
            value={houseId}
            onChange={(e) => setHouseId(e.target.value ? Number(e.target.value) : '')}
            style={{ width: '100%', padding: '8px 12px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff' }}
          >
            <option value="">-- Выберите дом --</option>
            {houses.map(h => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>

        {/* Дополнительные настройки для сенсора */}
        {type === 'sensor' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#e6e9ef', fontSize: 14 }}>
            <input type="checkbox" checked={storesLog} onChange={(e) => setStoresLog(e.target.checked)} />
            Сохранять историю показаний (storesLog)
          </label>
        )}

        <button
          type="submit"
          disabled={loading || !name.trim() || houseId === ''}
          style={{ padding: '10px 16px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}
        >
          {loading ? 'Создание...' : 'Создать'}
        </button>
      </form>
    </div>
  );
}