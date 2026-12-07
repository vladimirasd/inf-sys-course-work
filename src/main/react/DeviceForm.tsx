import React, { useEffect, useState } from 'react';
import './App.css';

export interface House { id: number; name: string; userId: number; }
export interface Tag {
  id?: number;
  tagClass: string;
  name: string;
  descr: string;
  userId?: number;
}

interface DeviceFormProps {
  onCreated?: (type: 'sensor' | 'actuator', device: any) => void;
  housesOverride?: House[];
}

export default function DeviceForm({ onCreated, housesOverride }: DeviceFormProps) {
  const [houses, setHouses] = useState<House[]>(housesOverride ?? []);
  const [type, setType] = useState<'sensor' | 'actuator'>('sensor');
  const [name, setName] = useState('');
  const [mqttTopic, setMqttTopic] = useState('');
  const [houseId, setHouseId] = useState<number | ''>('');
  const [storesLog, setStoresLog] = useState(true);

  // === Теги ===
  // существующие теги, загруженные с сервера
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  // выбранные существующие + новые (это то, что отправим на сервер)
  const [tags, setTags] = useState<Tag[]>([]);

  const [tagName, setTagName] = useState('');
  const [tagClass, setTagClass] = useState('custom');
  const [tagDescr, setTagDescr] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (housesOverride) {
      setHouses(housesOverride);
    } else {
      fetch('/api/house', { credentials: 'include' })
        .then(r => r.json())
        .then(data => setHouses(Array.isArray(data) ? data : []))
        .catch(() => setHouses([]));
    }

    // Загружаем все теги пользователя
    fetch('/api/tags', { credentials: 'include' })
      .then(r => (r.ok ? r.json() : []))
      .then(data => setAvailableTags(Array.isArray(data) ? data : []))
      .catch(() => setAvailableTags([]));
  }, [housesOverride]);

  // Создать НОВЫЙ тег и сразу выбрать его
  const addTag = async () => {
    if (!tagName.trim()) return;
    try {
      const res = await fetch('/api/tags/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: tagName.trim(),
          tagClass: tagClass.trim() || 'custom',
          descr: tagDescr.trim(),
        }),
      });
      if (!res.ok) throw new Error('Не удалось создать тег');
      const text = await res.text();
      const createdTag = text ? JSON.parse(text) : {
        name: tagName.trim(),
        tagClass: tagClass.trim() || 'custom',
        descr: tagDescr.trim(),
      };
      // добавляем в доступные и выбираем
      setAvailableTags(prev => [...prev, createdTag]);
      setTags(prev => [...prev, createdTag]);
      setTagName('');
      setTagDescr('');
    } catch (e: any) {
      setError(e.message);
    }
  };

  // Переключить выбор существующего тега
  const toggleExistingTag = (tag: Tag) => {
    const isSelected = tags.some(t => t.id === tag.id);
    if (isSelected) {
      setTags(prev => prev.filter(t => t.id !== tag.id));
    } else {
      setTags(prev => [...prev, tag]);
    }
  };

  const removeTag = (idx: number) => {
    setTags(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || houseId === '') {
      setError('Заполните название и выберите дом');
      return;
    }
    setLoading(true); setError(null); setSuccess(null);

    try {
      const endpoint = type === 'sensor' ? '/api/sensors/' : '/api/actuators/';

      const payload: any = {
        name: name.trim(),
        mqttTopic: mqttTopic.trim(),
        houseId: Number(houseId),
        tags,                        // ← как было, массив тегов
      };
      if (type === 'sensor') payload.storesLog = storesLog;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (res.status === 401 || res.status === 403) throw new Error('Требуется вход в систему');
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `${res.status} ${res.statusText}`);
      }

      const text = await res.text();
      const created = text ? JSON.parse(text) : payload;
      setSuccess(`${type === 'sensor' ? 'Сенсор' : 'Актуатор'} "${created.name}" создан!`);
      setName('');
      setMqttTopic('');
      setTags([]);
      onCreated?.(type, created);
    } catch (e: any) {
      setError(e.message ?? 'Ошибка создания');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, background: '#161922', borderRadius: 12, border: '1px solid #2a2f3e' }}>
      <h2 style={{ marginTop: 0, fontSize: 18, color: '#e6e9ef' }}>Добавить устройство</h2>

      {error && <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>}
      {success && <div style={{ background: '#1e3a2e', color: '#4ade80', padding: 10, borderRadius: 6, marginBottom: 16 }}>{success}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* --- типы устройств --- */}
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

        {/* --- название --- */}
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 }}>Название</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                 placeholder="Например: Temp Sensor"
                 style={{ width: '100%', padding: '8px 12px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff' }} />
        </div>

        {/* --- MQTT-топик --- */}
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 }}>MQTT-топик</label>
          <input type="text" value={mqttTopic} onChange={(e) => setMqttTopic(e.target.value)}
                 placeholder="Например: temp-sensor-1"
                 style={{ width: '100%', padding: '8px 12px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff' }} />
        </div>

        {/* --- дом --- */}
        <div>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 }}>Дом</label>
          <select value={houseId} onChange={(e) => setHouseId(e.target.value ? Number(e.target.value) : '')}
                  style={{ width: '100%', padding: '8px 12px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff' }}>
            <option value="">-- Выберите дом --</option>
            {Array.isArray(houses) && houses.map(h => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>

        {type === 'sensor' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#e6e9ef', fontSize: 14 }}>
            <input type="checkbox" checked={storesLog} onChange={(e) => setStoresLog(e.target.checked)} />
            Сохранять историю (storesLog)
          </label>
        )}

        {/* === ТЕГИ === */}
        <div style={{ border: '1px solid #2a2f3e', padding: 12, borderRadius: 8 }}>
          <div style={{ fontSize: 13, color: '#8b93a7', marginBottom: 8 }}>🏷️ Теги</div>

          {/* Существующие теги */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
            {availableTags.length === 0 && (
              <span style={{ color: '#4b5563', fontSize: 12 }}>Пока нет тегов</span>
            )}
            {availableTags.map(tag => {
              const isSelected = tags.some(t => t.id === tag.id);
              return (
                <span
                  key={tag.id}
                  onClick={() => toggleExistingTag(tag)}
                  style={{
                    cursor: 'pointer', padding: '4px 10px', borderRadius: 12, fontSize: 12,
                    background: isSelected ? '#60a5fa' : '#1e2a44',
                    border: '1px solid ' + (isSelected ? '#60a5fa' : '#3a4257'),
                    color: isSelected ? '#0f1117' : '#e6e9ef',
                  }}
                >
                  <span style={{ opacity: isSelected ? 0.7 : 1 }}>{tag.tagClass}:</span> {tag.name}
                </span>
              );
            })}
          </div>

          {/* Создание нового тега */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
            <input type="text" placeholder="tagClass (напр. room)" value={tagClass}
                   onChange={e => setTagClass(e.target.value)}
                   style={{ width: 100, padding: '6px 8px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 4, color: '#fff', fontSize: 12 }} />
            <input type="text" placeholder="name" value={tagName} onChange={e => setTagName(e.target.value)}
                   style={{ flex: 1, padding: '6px 8px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 4, color: '#fff', fontSize: 12 }} />
            <input type="text" placeholder="descr" value={tagDescr} onChange={e => setTagDescr(e.target.value)}
                   style={{ flex: 1, padding: '6px 8px', background: '#0f1117', border: '1px solid #2a2f3e', borderRadius: 4, color: '#fff', fontSize: 12 }} />
            <button type="button" onClick={addTag}
                    style={{ padding: '6px 12px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 4, fontWeight: 600, cursor: 'pointer', fontSize: 12 }}>
              + Создать тег
            </button>
          </div>

          {/* Выбранные теги */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {tags.map((t, i) => (
              <span key={i} style={{ background: '#1e2a44', border: '1px solid #3a4257', padding: '4px 10px', borderRadius: 12, fontSize: 12, color: '#e6e9ef', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: '#8b93a7' }}>{t.tagClass}:</span> {t.name}
                <button type="button" onClick={() => removeTag(i)}
                        style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: 14, padding: 0, lineHeight: 1 }}>×</button>
              </span>
            ))}
            {tags.length === 0 && <span style={{ color: '#4b5563', fontSize: 12 }}>Не выбрано ни одного тега</span>}
          </div>
        </div>

        <button type="submit" disabled={loading || !name.trim() || houseId === ''}
                style={{ padding: '10px 16px', background: '#60a5fa', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer', opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Создание…' : 'Создать'}
        </button>
      </form>
    </div>
  );
}