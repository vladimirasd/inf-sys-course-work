import React, { useEffect, useState } from 'react';
import './App.css'; // используем те же стили

export interface House {
  id: number;
  name: string;
  userId: number;
}

interface HousePanelProps {
  /** Колбэк после успешного создания дома — можно сразу обновить список устройств */
  onHouseCreated?: (house: House) => void;
  /** Колбэк при выборе дома (если нужен) */
  onHouseSelected?: (house: House) => void;
}

export default function HousePanel({ onHouseCreated, onHouseSelected }: HousePanelProps) {
  const [houses, setHouses] = useState<House[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Загрузка домов
  const loadHouses = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/house', {
        credentials: 'include', // JWT-кука httpOnly отправится сама
      });
      if (res.status === 401 || res.status === 403) {
        setError('Требуется вход в систему');
        return;
      }
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      const data: House[] = await res.json();
      setHouses(data);
    } catch (e: any) {
      setError(e.message ?? 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHouses();
  }, []);

  // Создание дома
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Введите название дома');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch('/api/house/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name: name.trim() }),
        // userId подставится на бэкенде из JWT (или передайте явно, если контроллер требует)
      });

      if (res.status === 401 || res.status === 403) {
        setError('Требуется вход в систему');
        return;
      }
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `${res.status} ${res.statusText}`);
      }

      const created: House = await res.json();
      setHouses((prev) => [...prev, created]);
      setName('');
      setSelectedId(created.id);
      onHouseCreated?.(created);
      onHouseSelected?.(created);
    } catch (e: any) {
      setError(e.message ?? 'Не удалось создать дом');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="house-panel">
      <h3>🏠 Мои дома</h3>

      {error && <div className="error-box">{error}</div>}

      {/* Список домов */}
      <div className="house-list">
        {loading && <div className="hint">Загрузка…</div>}
        {!loading && houses.length === 0 && (
          <div className="hint">Пока нет домов. Создайте первый.</div>
        )}
        {houses.map((h) => (
          <div
            key={h.id}
            className={`house-item ${selectedId === h.id ? 'selected' : ''}`}
            onClick={() => {
              setSelectedId(h.id);
              onHouseSelected?.(h);
            }}
          >
            <span className="house-name">{h.name}</span>
            <span className="house-meta">id: {h.id}</span>
          </div>
        ))}
      </div>

      {/* Форма создания */}
      <form className="house-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Название дома"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={creating}
        />
        <button type="submit" disabled={creating || !name.trim()}>
          {creating ? 'Создание…' : 'Создать'}
        </button>
      </form>
    </div>
  );
}