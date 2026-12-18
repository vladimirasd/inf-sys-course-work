import React, { useEffect, useState } from 'react';
import './App.css';

export interface Tag {
  id?: number;
  tagClass: string;
  name: string;
  descr: string;
}

export interface Device {
  id: number;
  name: string;
  houseId: number;
  online: boolean;
  tags: Tag[];
  value?: number | null;
}

interface EditDeviceModalProps {
  type: 'sensor' | 'actuator';
  device: Device;
  allTags: Tag[];
  onClose: () => void;
  onSaved: () => void;
}

// Компонент модального окна для редактирования
function EditDeviceModal({ type, device, allTags, onClose, onSaved }: EditDeviceModalProps) {
  const [name, setName] = useState(device.name);
  const [selectedTags, setSelectedTags] = useState<Tag[]>(device.tags || []);
  const [newTagName, setNewTagName] = useState('');
  const [newTagClass, setNewTagClass] = useState('custom');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Отвязать тег
  const removeTag = (tagId: number) => {
    setSelectedTags(prev => prev.filter(t => t.id !== tagId));
  };

  // Привязать существующий
  const addExistingTag = (tag: Tag) => {
    if (!selectedTags.some(t => t.id === tag.id)) {
      setSelectedTags(prev => [...prev, tag]);
    }
  };

  // Создать и сразу привязать новый тег
  const createAndAddTag = async () => {
    if (!newTagName.trim()) return;
    try {
      const res = await fetch('/api/tags/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: newTagName.trim(),
          tagClass: newTagClass.trim() || 'custom',
          descr: ''
        }),
      });
      if (!res.ok) throw new Error('Ошибка создания тега');
      const createdTag = await res.json();
      // Добавляем в выбранные и в общий список (чтобы потом onSaved подтянул)
      setSelectedTags(prev => [...prev, createdTag]);
      setNewTagName('');
    } catch (e: any) {
      setError(e.message);
    }
  };

  // Сохранить изменения
  const handleSave = async () => {
    setSaving(true); setError(null);
    try {
      const endpoint = type === 'sensor' ? `/api/sensors/${device.id}` : `/api/actuators/${device.id}`;
      
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          id: device.id,
          name: name.trim(),
          houseId: device.houseId,
          tags: selectedTags,
          // storesLog: true, // если у сенсора нужно обновлять
        }),
      });

      if (!res.ok) throw new Error('Ошибка сохранения');
      onSaved();
      onClose();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000
    }}>
      <div style={{ background: '#161922', padding: 20, borderRadius: 12, width: 500, border: '1px solid #2a2f3e' }}>
        <h3 style={{ marginTop: 0 }}>Редактировать {type === 'sensor' ? 'сенсор' : 'актуатор'} #{device.id}</h3>
        
        {error && <div style={{ color: 'red', marginBottom: 10 }}>{error}</div>}

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 }}>Название</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)}
                 style={{ width: '100%', padding: 8, background: '#0f1117', color: '#fff', border: '1px solid #2a2f3e', borderRadius: 6 }} />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 8 }}>Выбранные теги</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {selectedTags.map(t => (
              <span key={t.id} style={{ background: '#1e2a44', padding: '4px 10px', borderRadius: 12, fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                {t.tagClass}:{t.name}
                <button type="button" onClick={() => removeTag(t.id!)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer' }}>×</button>
              </span>
            ))}
            {selectedTags.length === 0 && <span style={{ fontSize: 12, color: '#666' }}>Нет тегов</span>}
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 8 }}>Добавить существующие</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {allTags.filter(t => !selectedTags.some(st => st.id === t.id)).map(tag => (
              <span key={tag.id} onClick={() => addExistingTag(tag)}
                    style={{ cursor: 'pointer', background: '#0f1117', border: '1px dashed #3a4257', padding: '4px 10px', borderRadius: 12, fontSize: 12, color: '#8b93a7' }}>
                + {tag.tagClass}:{tag.name}
              </span>
            ))}
          </div>
        </div>

        <div style={{ marginBottom: 20, borderTop: '1px solid #2a2f3e', paddingTop: 16 }}>
          <label style={{ display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 8 }}>Создать новый тег</label>
          <div style={{ display: 'flex', gap: 6 }}>
            <input type="text" placeholder="class" value={newTagClass} onChange={e => setNewTagClass(e.target.value)} style={{ width: 80, padding: 6, borderRadius: 4 }} />
            <input type="text" placeholder="name" value={newTagName} onChange={e => setNewTagName(e.target.value)} style={{ flex: 1, padding: 6, borderRadius: 4 }} />
            <button type="button" onClick={createAndAddTag} style={{ padding: '6px 12px', background: '#60a5fa', color: '#000', borderRadius: 4, border: 'none' }}>Создать</button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button onClick={onClose} style={{ padding: '8px 16px', background: 'transparent', color: '#fff', border: '1px solid #2a2f3e', borderRadius: 6 }}>Отмена</button>
          <button onClick={handleSave} disabled={saving} style={{ padding: '8px 16px', background: '#60a5fa', color: '#000', borderRadius: 6, border: 'none', fontWeight: 'bold' }}>
            {saving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
}


// Основной компонент списка
export default function DevicesList() {
  const [sensors, setSensors] = useState<Device[]>([]);
  const [actuators, setActuators] = useState<Device[]>([]);
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [filterTagId, setFilterTagId] = useState<number | ''>('');
  
  // Стейт для модалки: { type, device } или null
  const [editing, setEditing] = useState<{ type: 'sensor' | 'actuator', device: Device } | null>(null);

  const loadData = async () => {
    try {
      const [sRes, aRes, tRes] = await Promise.all([
        fetch('/api/sensors/', { credentials: 'include' }),
        fetch('/api/actuators/', { credentials: 'include' }),
        fetch('/api/tags', { credentials: 'include' }),
      ]);
      
      const sData = sRes.ok ? await sRes.json() : [];
      const aData = aRes.ok ? await aRes.json() : [];
      const tData = tRes.ok ? await tRes.json() : [];

      setSensors(Array.isArray(sData) ? sData.toSorted((a, b) => a.id - b.id) : []);
      setActuators(Array.isArray(aData) ? aData.toSorted((a, b) => a.id - b.id) : []);
      setAllTags(Array.isArray(tData) ? tData.toSorted((a, b) => a.id - b.id) : []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleDelete = async (type: 'sensor' | 'actuator', id: number) => {
    if (!window.confirm('Удалить устройство?')) return;
    await fetch(`/api/${type}s/${id}`, { method: 'DELETE', credentials: 'include' });
    loadData();
  };

    const renderTable = (data: Device[], type: 'sensor' | 'actuator') => {
    const filtered = filterTagId
      ? data.filter(d => d.tags?.some((t: Tag) => t.id === filterTagId))
      : data;

    return (
      <div style={{ marginBottom: 30 }}>
        <h3>{type === 'sensor' ? '📡 Сенсоры' : '⚙️ Актуаторы'}</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: '#1a1d27' }}>
          <thead>
            <tr style={{ background: '#2a2f3e', color: '#8b93a7', textAlign: 'left' }}>
              <th style={{ padding: 10 }}>ID</th>
              <th style={{ padding: 10 }}>Название</th>
              <th style={{ padding: 10 }}>Статус</th>
              
              {/* Колонка значения только для сенсоров */}
              {type === 'sensor' && <th style={{ padding: 10 }}>Значение</th>}
              
              <th style={{ padding: 10 }}>Теги</th>
              <th style={{ padding: 10 }}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(d => (
              <tr key={d.id} style={{ borderBottom: '1px solid #2a2f3e' }}>
                <td style={{ padding: 10 }}>{d.id}</td>
                <td style={{ padding: 10 }}>{d.name}</td>
                
                {/* Статус онлайн/офлайн */}
                <td style={{ padding: 10 }}>
                  <span style={{ color: d.online ? '#4ade80' : '#f87171', fontSize: 12, fontWeight: 600 }}>
                    {d.online ? 'online' : 'offline'}
                  </span>
                </td>

                {/* Ячейка значения только для сенсоров */}
                {type === 'sensor' && (
                  <td style={{ padding: 10, fontWeight: 600, color: d.value != null ? '#60a5fa' : '#666' }}>
                    {d.value != null ? d.value : 'null'}
                  </td>
                )}

                <td style={{ padding: 10 }}>
                  {d.tags && d.tags.length > 0 ? d.tags.map((t: Tag) => (
                    <span key={t.id} style={{ background: '#3a4257', padding: '2px 6px', borderRadius: 4, marginRight: 4, fontSize: 11 }}>
                      {t.tagClass}:{t.name}
                    </span>
                  )) : <span style={{ color: '#666', fontSize: 12 }}>Нет тегов</span>}
                </td>
                <td style={{ padding: 10 }}>
                  <button onClick={() => setEditing({ type, device: d })} style={{ marginRight: 8, cursor: 'pointer' }}>
                    ✏️ Изменить
                  </button>
                  <button onClick={() => handleDelete(type, d.id)} style={{ color: 'red', cursor: 'pointer' }}>
                    🗑 Удалить
                  </button>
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
          {allTags.map((t: Tag) => <option key={t.id} value={t.id}>{t.tagClass}:{t.name}</option>)}
        </select>
      </div>

      {renderTable(sensors, 'sensor')}
      {renderTable(actuators, 'actuator')}

      {/* Модальное окно */}
      {editing && (
        <EditDeviceModal
          type={editing.type}
          device={editing.device}
          allTags={allTags}
          onClose={() => setEditing(null)}
          onSaved={loadData}
        />
      )}
    </div>
  );
}