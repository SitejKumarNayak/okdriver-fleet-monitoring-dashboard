import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useDashboard } from '../context/DashboardContext';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001';

export function useWebSocket() {
    const { dispatch } = useDashboard();
    const socketRef = useRef(null);

    useEffect(() => {
        const socket = io(BACKEND_URL, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 5,
            reconnectionDelay: 2000,
        });

        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('🔌 WebSocket connected:', socket.id);
            dispatch({ type: 'WS_CONNECTED' });
        });

        socket.on('disconnect', () => {
            console.log('🔌 WebSocket disconnected');
            dispatch({ type: 'WS_DISCONNECTED' });
        });

        socket.on('init_data', (data) => {
            console.log('📦 init_data received');
            dispatch({ type: 'WS_INIT', payload: data });
        });

        socket.on('new_event', (event) => {
            dispatch({ type: 'WS_NEW_EVENT', payload: event });
        });

        socket.on('critical_alert', (alert) => {
            console.log('🚨 critical_alert:', alert.message);
            dispatch({ type: 'WS_CRITICAL_ALERT', payload: alert });
        });

        socket.on('risk_score_updated', (data) => {
            console.log('⚠️ risk_score_updated:', data.message);
            dispatch({ type: 'WS_RISK_UPDATED', payload: data });
        });

        return () => {
            socket.disconnect();
        };
    }, [dispatch]);

    return socketRef;
}
