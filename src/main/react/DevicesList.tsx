import React, { useEffect, useState } from 'react';
import './App.css';

export default function DevicesList() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [actuators, setActuators] = useState<any[]>([]);
  const [allTags, setAllTags] = useState<any[]>([]);
  const [filterTagId, setFilterTagId] = useState<number | ''>('');

  const loadData = async () => {
    try {
      const [sRes, aRes, tRes] = await Promise.all([
        fetch('/api/sensors/', { credentials: 'include' }),
        fetch('/api/actuators/', { credentials: 'include' }),
        fetch('/api/tags/', { credentials: 'include' }),
      ]);
      setSensors(await sRes.json());
      setActuators(await aRes.json());
      setAllTags(await tRes.json());
    } catch (e) { console.error(e); }
  };

  useEffect(() => { loadData(); }, []);

  const handleDelete = async (type: 'sensor' | 'actuator', id: number) => {
    if (!window.confirm('Удалить устройство?')) return;
    await fetch(`/api/${type}s/${id}`, { method: 'DELETE', credentials: 'include' });
    loadData();
  };

  // Полноценное редактирование через prompt (можно заменить на модалку)
  const handleEdit = async (type: 'sensor' | 'actuator', device: any) => {
    const newName = window.prompt('Введите новое название:', device.name);
    if (newName !== null && newName.trim() !== '') {
      await fetch(`/api/${type}s/${device.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: device.id, name: newName, houseId: device.houseId, storesLog: device.storesLog }),
      });
      loadData();
    }
  };

  const renderTable = (data: any[], type: 'sensor' | 'actuator') => {
    const filtered = filterTagId
      ? data.filter(d => d.tags?.some((t: any) => t.id === filterTagId))
      : data;

    return (
      <div style={{ marginBottom: 30 }}>
        <h3>{type === 'sensor' ? '📡 Сенсоры' : '⚙️ Актуаторы'}</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#1a1d27' }}>
          <thead>
            <tr style={{ background: '#2a2f3e', color: '#8b93a7', textAlign: 'left' }}>
              <th style={{ padding: 10 }}>ID</th>
              <th style={{ padding: 10 }}>Название</th>
              <th style={{ padding: 10 }}>Теги</th>
              <th style={{ padding: 10 }}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(d => (
              <tr key={d.id} style={{ borderBottom: '1px solid #2a2f3e' }}>
                <td style={{ padding: 10 }}>{d.id}</td>
                <td style={{ padding: 10 }}>{d.name}</td>
                <td style={{ padding: 10 }}>
                  {d.tags && d.tags.length > 0 ? d.tags.map((t: any) => (
                    <span key={t.id} style={{ background: '#3a4257', padding: '2px 6px', borderRadius: 4, marginRight: 4, fontSize: 11 }}>
                      {t.tagClass}:{t.name}
                    </span>
                  )) : <span style={{ color: '#666', fontSize: 12 }}>Нет тегов</span>}
                </td>
                <td style={{ padding: 10 }}>
                  <button onClick={() => handleEdit(type, d)} style={{ marginRight: 8 }}>✏️ Изменить</button>
                  <button onClick={() => handleDelete(type, d.id)} style={{ color: 'red' }}>🗑 Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', color: '#fff' }}>
      <h2>Все устройства</h2>
      
      <div style={{ marginBottom: 20 }}>
        <label>Фильтр по тегу: </label>
        <select value={filterTagId} onChange={e => setFilterTagId(e.target.value ? Number(e.target.value) : '')}>
          <option value="">-- Все теги --</option>
          {allTags.map((t: any) => <option key={t.id} value={t.id}>{t.tagClass}:{t.name}</option>)}
        </select>
      </div>

      {renderTable(sensors, 'sensor')}
      {renderTable(actuators, 'actuator')}
    </div>
  );
}