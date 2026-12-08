import { useCallback, useEffect, useRef, useState } from 'react';
import { useNotifications } from './NotificationContext';

export function usePairingSocket(isAuthenticated: boolean) { // <-- Добавили параметр
    const [requests, setRequests] = useState([]);
    const [connected, setConnected] = useState(false);
    const wsRef = useRef<WebSocket | null>(null);
    const timerRef = useRef<any>(null);
    const unmounted = useRef(false);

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
    if (!isAuthenticated) {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
        return;
    }

    refresh();
    unmounted.current = false;

    const connect = () => {
        if (unmounted.current) return;

        const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
        // ⚡ Больше никаких ?name=, только чистый URL
        const url = `${proto}://${window.location.host}/ws`;
        
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
            setConnected(true);
            refresh();
        };
        ws.onclose = () => {
            setConnected(false);
            // Переподключаемся, если пользователь всё ещё авторизован
            if (!unmounted.current && isAuthenticated) {
                timerRef.current = setTimeout(connect, 3000);
            }
        };
        ws.onerror = () => ws.close();
        
        ws.onmessage = (event) => {
            if (typeof event.data === 'string') {
                if (event.data.startsWith('NOTIFICATION:')) {
                    const text = event.data.substring('NOTIFICATION:'.length).trim();
                    addNotification(text);
                } else {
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
}, [refresh, addNotification, isAuthenticated]);
    const accept = async (pairingId: number, houseId: number) => {
        const res = await fetch(`/api/pairing/${pairingId}/accept/${houseId}`, {
            method: 'POST', credentials: 'include',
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