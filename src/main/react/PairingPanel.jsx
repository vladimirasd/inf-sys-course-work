import React, { useEffect, useState } from 'react';

export default function PairingPanel({ requests, connected, onAccept, onDecline }) {
    const [busy, setBusy] = useState({});
    const [errors, setErrors] = useState({});
    const [houses, setHouses] = useState([]);

    // модалка accept
    const [accepting, setAccepting] = useState(null);   // объект запроса или null
    const [selectedHouseId, setSelectedHouseId] = useState('');

    // Загружаем дома пользователя один раз
    useEffect(() => {
        fetch('/api/house', { credentials: 'include' })
            .then(r => (r.ok ? r.json() : []))
            .then(d => setHouses(Array.isArray(d) ? d : []))
            .catch(() => setHouses([]));
    }, []);

    const openAccept = (req) => {
        setAccepting(req);
        setSelectedHouseId(req.houseId ?? '');   // предзаполняем домом из запроса
        setErrors(prev => { const n = { ...prev }; delete n[req.pairingId]; return n; });
    };

    const confirmAccept = async () => {
        if (!accepting || selectedHouseId === '') return;
        const pairingId = accepting.pairingId;

        setBusy(prev => ({ ...prev, [pairingId]: 'accept' }));
        try {
            const ok = await onAccept(pairingId, Number(selectedHouseId));
            if (!ok) throw new Error('Сервер отклонил действие');
            setAccepting(null);
        } catch (e) {
            setErrors(prev => ({ ...prev, [pairingId]: e?.message || 'Ошибка' }));
        } finally {
            setBusy(prev => { const n = { ...prev }; delete n[pairingId]; return n; });
        }
    };

    const handleDecline = async (pairingId) => {
        setBusy(prev => ({ ...prev, [pairingId]: 'decline' }));
        setErrors(prev => { const n = { ...prev }; delete n[pairingId]; return n; });
        try {
            const ok = await onDecline(pairingId);
            if (!ok) throw new Error('Сервер отклонил действие');
        } catch (e) {
            setErrors(prev => ({ ...prev, [pairingId]: e?.message || 'Ошибка' }));
        } finally {
            setBusy(prev => { const n = { ...prev }; delete n[pairingId]; return n; });
        }
    };

    const fmtDate = (ts) => {
        if (!ts) return '—';
        const d = new Date(ts);
        return isNaN(d.getTime()) ? String(ts) : d.toLocaleString('ru-RU');
    };

    return (
        <>
            <div style={{ marginTop: 20, padding: 20, background: '#161922', borderRadius: 12, border: '1px solid #2a2f3e' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <h2 style={{ margin: 0, fontSize: 18, color: '#e6e9ef' }}>Ожидают подтверждения</h2>
                    <span style={{ fontSize: 12, color: '#8b93a7' }}>
            {requests.length === 0 ? 'нет запросов' : String(requests.length)}
          </span>
                </div>

                {requests.length === 0 ? (
                    <div style={{ color: '#4b5563', fontSize: 13 }}>Нет входящих запросов от устройств</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                            <thead>
                            <tr style={{ color: '#8b93a7', textAlign: 'left' }}>
                                <th style={th}>Pairing ID</th>
                                <th style={th}>Username</th>
                                <th style={th}>Тип</th>
                                <th style={th}>Имя</th>
                                <th style={th}>Топик</th>
                                <th style={th}>Создан</th>
                                <th style={th}>Действия</th>
                            </tr>
                            </thead>
                            <tbody>
                            {requests.map(r => (
                                <tr key={r.pairingId} style={{ borderTop: '1px solid #2a2f3e' }}>
                                    <td style={td} title={r.pairingId}>
                                        <code style={{ fontSize: 11 }}>{String(r.pairingId).slice(0, 8)}…</code>
                                    </td>
                                    <td style={td}>{r.username || '—'}</td>
                                    <td style={td}>{r.deviceType === 'sensor' ? '📡 сенсор' : '⚙️ актуатор'}</td>
                                    <td style={td}>{r.deviceName}</td>
                                    <td style={td} title={r.deviceTopic}>
                                        <code style={{ fontSize: 11 }}>{r.deviceTopic || '—'}</code>
                                    </td>
                                    <td style={td}>{fmtDate(r.createdAt)}</td>
                                    <td style={td}>
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <button
                                                disabled={!!busy[r.pairingId]}
                                                onClick={() => openAccept(r)}
                                                style={btnAccept}
                                            >
                                                Принять
                                            </button>
                                            <button
                                                disabled={!!busy[r.pairingId]}
                                                onClick={() => handleDecline(r.pairingId)}
                                                style={btnDecline}
                                            >
                                                {busy[r.pairingId] === 'decline' ? '…' : 'Отклонить'}
                                            </button>
                                        </div>
                                        {errors[r.pairingId] && (
                                            <div style={{ color: '#f87171', fontSize: 11, marginTop: 4 }}>{errors[r.pairingId]}</div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* ───── Модалка выбора дома ───── */}
            {accepting && (
                <div style={overlay} onClick={() => setAccepting(null)}>
                    <div style={card} onClick={e => e.stopPropagation()}>
                        <h3 style={{ margin: '0 0 4px', color: '#e6e9ef', fontSize: 16 }}>Принять устройство</h3>
                        <div style={{ color: '#8b93a7', fontSize: 12, marginBottom: 14 }}>
                            {accepting.deviceType === 'sensor' ? '📡' : '⚙️'} {accepting.deviceName}
                            {accepting.deviceTopic && (
                                <div style={{ marginTop: 4 }}>
                                    <code style={{ fontSize: 11, color: '#60a5fa' }}>{accepting.deviceTopic}</code>
                                </div>
                            )}
                        </div>

                        <label style={lbl}>Дом</label>
                        <select
                            value={selectedHouseId}
                            onChange={e => setSelectedHouseId(e.target.value)}
                            style={select}
                            autoFocus
                        >
                            <option value="">-- Выберите дом --</option>
                            {houses.map(h => (
                                <option key={h.id} value={h.id}>{h.name}</option>
                            ))}
                        </select>

                        {houses.length === 0 && (
                            <div style={{ color: '#f87171', fontSize: 11, marginTop: 6 }}>
                                У вас нет домов. Создайте дом на вкладке «Houses».
                            </div>
                        )}

                        <div style={{ display: 'flex', gap: 8, marginTop: 16, justifyContent: 'flex-end' }}>
                            <button onClick={() => setAccepting(null)} style={btnSecondary}>
                                Отмена
                            </button>
                            <button
                                onClick={confirmAccept}
                                disabled={selectedHouseId === '' || !!busy[accepting.pairingId]}
                                style={{
                                    ...btnAccept,
                                    opacity: (selectedHouseId === '' || !!busy[accepting.pairingId]) ? 0.5 : 1,
                                }}
                            >
                                {busy[accepting.pairingId] === 'accept' ? '…' : 'Принять'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

const th = { padding: '8px 10px', fontWeight: 600, fontSize: 12, textTransform: 'uppercase' };
const td = { padding: '10px', color: '#e6e9ef', verticalAlign: 'top' };
const btnAccept = { padding: '6px 12px', background: '#22c55e', color: '#0f1117', border: 'none', borderRadius: 6, fontWeight: 700, cursor: 'pointer', fontSize: 12 };
const btnDecline = { padding: '6px 12px', background: '#3a1f1f', color: '#f87171', border: '1px solid #f87171', borderRadius: 6, fontWeight: 700, cursor: 'pointer', fontSize: 12 };
const btnSecondary = { padding: '6px 12px', background: 'transparent', color: '#8b93a7', border: '1px solid #3a4257', borderRadius: 6, fontWeight: 600, cursor: 'pointer', fontSize: 12 };

const overlay = {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
};
const card = {
    background: '#161922', border: '1px solid #2a2f3e', borderRadius: 12,
    padding: 20, minWidth: 320, maxWidth: 420, width: '90%',
    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
};
const lbl = { display: 'block', fontSize: 12, color: '#8b93a7', marginBottom: 4 };
const select = {
    width: '100%', padding: '8px 12px',
    background: '#0f1117', border: '1px solid #2a2f3e',
    borderRadius: 6, color: '#fff',
};