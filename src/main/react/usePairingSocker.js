import { useCallback, useEffect, useRef, useState } from 'react';

export function usePairingSocket() {
    const [requests, setRequests] = useState([]);
    const [connected, setConnected] = useState(false);
    const wsRef = useRef(null);
    const timerRef = useRef(null);
    const unmounted = useRef(false);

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
            const proto = 'ws';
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
            ws.onmessage = () => {
                refresh();
            };
        };

        connect();
        return () => {
            unmounted.current = true;
            if (timerRef.current) clearTimeout(timerRef.current);
            wsRef.current?.close();
        };
    }, [refresh]);

    const accept = async (pairingId, houseId) => {
        const res = await fetch(`/api/pairing/${pairingId}/accept/${houseId}`, {
            method: 'POST',
            credentials: 'include',
        });
        if (res.ok) await refresh();
        return res.ok;
    };

    const decline = async (pairingId) => {
        const res = await fetch(`/api/pairing/${pairingId}/decline`, {
            method: 'POST', credentials: 'include',
        });
        if (res.ok) await refresh();
        return res.ok;
    };

    return { requests, connected, accept, decline, refresh };
}