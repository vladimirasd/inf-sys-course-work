import { useCallback, useEffect, useRef, useState } from 'react';
import { useNotifications } from './NotificationContext';

export function usePairingSocket() {
    const [requests, setRequests] = useState([]);
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const timerRef = useRef<any>(null);
    const unmounted = useRef(false);
    
    // Получаем функцию добавления уведомлений из контекста
    const { addNotification } = useNotifications();

    const refresh = useCallback(async () => {
        try {
            const res = await fetch('/api/pairing/', { credentials: 'include' });
            if (!res.ok) return;
            const data = await res.json();
            setRequests(Array.isArray(data) ? data : []);
        } catch { }
    }, []);

    useEffect(() => {
        refresh();
        unmounted.current = false;

        const connect = () => {
            if (unmounted.current) return;
            const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
            const url = `${proto}://${window.location.host}/ws`;
            const ws = new WebSocket(url);
            wsRef.current = ws;

            ws.onopen = () => {
                setConnected(true);
                refresh();
            };
            ws.onclose = () => {
                setConnected(false);
                if (!unmounted.current) timerRef.current = setTimeout(connect, 3000);
            };
            ws.onerror = () => ws.close();
            
            ws.onmessage = (event) => {
                // Проверяем формат сообщения
                if (typeof event.data === 'string') {
                    if (event.data.startsWith('NOTIFICATION:')) {
                        const text = event.data.substring('NOTIFICATION:'.length).trim();
                        addNotification(text);
                    } else {
                        // Если это не уведомление, то старый функционал (обновление списка запросов)
                        refresh();
                    }
                }
            };
        };

        connect();
        return () => {
            unmounted.current = true;
            if (timerRef.current) clearTimeout(timerRef.current);
            wsRef.current?.close();
        };
    }, [refresh, addNotification]);

    const accept = async (pairingId: number, houseId: number) => {
        const res = await fetch(`/api/pairing/${pairingId}/accept/${houseId}`, {
            method: 'POST',
            credentials: 'include',
        });
        if (res.ok) await refresh();
        return res.ok;
    };

    const decline = async (pairingId: number) => {
        const res = await fetch(`/api/pairing/${pairingId}/decline`, {
            method: 'POST', credentials: 'include',
        });
        if (res.ok) await refresh();
        return res.ok;
    };

    return { requests, connected, accept, decline, refresh };
}