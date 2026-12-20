import React, { useEffect, useState } from 'react';

// ─── Endpoints ────────────────────────────────────────────────────────────────
// Взяты из DeviceForm: GET /api/tags, POST /api/tags/create.
// Если на бэкенде REST-стиль (PUT/DELETE на /api/tags/{id}) — замените здесь:
const ENDPOINTS = {
  list:   '/api/tags',
  create: '/api/tags/create',
  update: (id) => `/api/tags/update/${id}`,   // ← или `/api/tags/${id}` (PUT)
  remove: (id) => `/api/tags/delete/${id}`,   // ← или `/api/tags/${id}` (DELETE)
};
// ──────────────────────────────────────────────────────────────────────────────

async function api(url, opts = {}) {
  const res = await fetch(url, { credentials: 'include', ...opts });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `${res.status} ${res.statusText}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

export default function TagsTab() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // форма создания/редактирования
  const [editingId, setEditingId] = useState(null);
  const [tagClass, setTagClass] = useState('custom');
  const [tagName, setTagName] = useState('');
  const [tagDescr, setTagDescr] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadTags = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api(ENDPOINTS.list);
      setTags(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTags(); }, []);

  const resetForm = () => {
    setEditingId(null);
    setTagClass('custom');
    setTagName('');
    setTagDescr('');
  };

  const startEdit = (tag) => {
    setEditingId(tag.id);
    setTagClass(tag.tagClass || 'custom');
    setTagName(tag.name || '');
    setTagDescr(tag.descr || '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!tagName.trim()) return;
    setSubmitting(true);
    setError(null);

    const body = {
      name: tagName.trim(),
      tagClass: tagClass.trim() || 'custom',
      descr: tagDescr.trim(),
    };

    try {
      if (editingId !== null) {
        await api(ENDPOINTS.update(editingId), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      } else {
        await api(ENDPOINTS.create, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      }
      resetForm();
      await loadTags();
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Удалить этот тег? Действие необратимо.')) return;
    setError(null);
    try {
      await api(ENDPOINTS.remove(id), { method: 'DELETE' });
      if (editingId === id) resetForm();
      await loadTags();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: '0 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#e6e9ef', margin: 0, fontSize: 20 }}>🏷️ Теги</h2>
        <div style={{ flex: 1 }} />
        <button onClick={loadTags} disabled={loading}
          style={{
            padding: '6px 12px', background: '#161922', color: '#e6e9ef',
            border: '1px solid #2a2f3e', borderRadius: 6, cursor: 'pointer',
            opacity: loading ? 0.6 : 1,
          }}>
          {loading ? '…' : '↻ Обновить'}
        </button>
      </div>

      {error && (
        <div className="error-box" style={{ marginBottom: 16 }}>{error}</div>
      )}

      {/* Форма создания / редактирования */}
      <form onSubmit={handleSubmit} style={{
        background: '#161922', padding: 16, borderRadius: 12,
        border: '1px solid ' + (editingId !== null ? '#60a5fa' : '#2a2f3e'),
        marginBottom: 24,
      }}>
        <h3 style={{ margin: '0 0 12px', fontSize: 13, color: '#8b93a7' }}>
          {editingId !== null ? `✏️ Редактирование тега #${editingId}` : '➕ Новый тег'}
        </h3>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'stretch' }}>
          <input
            type="text" placeholder="tagClass" value={tagClass}
            onChange={(e) => setTagClass(e.target.value)}
            style={{
              width: 140, padding: '8px 12px', background: '#0f1117',
              border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff',
            }}
          />
          <input
            type="text" placeholder="name" value={tagName}
            onChange={(e) => setTagName(e.target.value)}
            style={{
              flex: 1, minWidth: 180, padding: '8px 12px', background: '#0f1117',
              border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff',
            }}
          />
          <input
            type="text" placeholder="descr" value={tagDescr}
            onChange={(e) => setTagDescr(e.target.value)}
            style={{
              flex: 2, minWidth: 200, padding: '8px 12px', background: '#0f1117',
              border: '1px solid #2a2f3e', borderRadius: 6, color: '#fff',
            }}
          />
          <button type="submit" disabled={submitting || !tagName.trim()}
            style={{
              padding: '8px 16px', background: '#60a5fa', color: '#0f1117',
              border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer',
              opacity: submitting || !tagName.trim() ? 0.6 : 1,
            }}>
            {submitting ? '…' : editingId !== null ? 'Сохранить' : 'Создать'}
          </button>

          {editingId !== null && (
            <button type="button" onClick={resetForm}
              style={{
                padding: '8px 16px', background: 'transparent', color: '#8b93a7',
                border: '1px solid #2a2f3e', borderRadius: 6, cursor: 'pointer',
              }}>
              Отмена
            </button>
          )}
        </div>
      </form>

      {/* Список тегов */}
      {loading && tags.length === 0 ? (
        <div style={{ color: '#8b93a7' }}>Загрузка…</div>
      ) : tags.length === 0 ? (
        <div style={{ color: '#4b5563', textAlign: 'center', padding: 40 }}>
          Тегов ещё нет. Создайте первый выше ☝️
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {tags.map((tag) => {
            const isEditing = editingId === tag.id;
            return (
              <div key={tag.id} style={{
                background: '#161922',
                border: '1px solid ' + (isEditing ? '#60a5fa' : '#2a2f3e'),
                borderRadius: 8, padding: 12,
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <span style={{
                  fontSize: 11, color: '#8b93a7', background: '#1e2a44',
                  padding: '2px 8px', borderRadius: 10, whiteSpace: 'nowrap',
                }}>
                  {tag.tagClass}
                </span>

                <span style={{ color: '#e6e9ef', fontWeight: 600 }}>{tag.name}</span>
                <span style={{ color: '#8b93a7', fontSize: 13, flex: 1 }}>
                  {tag.descr || <em style={{ opacity: 0.5 }}>без описания</em>}
                </span>

                <span style={{ color: '#4b5563', fontSize: 11 }}>#{tag.id}</span>

                <button onClick={() => startEdit(tag)} title="Редактировать"
                  style={{
                    padding: '4px 10px', background: '#1e2a44', color: '#60a5fa',
                    border: '1px solid #3a4257', borderRadius: 4,
                    cursor: 'pointer', fontSize: 12,
                  }}>
                  ✏️
                </button>
                <button onClick={() => handleDelete(tag.id)} title="Удалить"
                  style={{
                    padding: '4px 10px', background: '#3a1e1e', color: '#f87171',
                    border: '1px solid #5a2a2a', borderRadius: 4,
                    cursor: 'pointer', fontSize: 12,
                  }}>
                  🗑
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}