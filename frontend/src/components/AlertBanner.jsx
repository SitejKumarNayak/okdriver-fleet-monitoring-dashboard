import { useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import styles from './AlertBanner.module.css';

export default function AlertBanner() {
    const { state, dispatch } = useDashboard();
    const { alerts } = state;

    // Auto-dismiss after 8 seconds
    useEffect(() => {
        if (alerts.length === 0) return;
        const timer = setTimeout(() => {
            dispatch({ type: 'DISMISS_ALERT', payload: alerts[alerts.length - 1].id });
        }, 8000);
        return () => clearTimeout(timer);
    }, [alerts, dispatch]);

    if (alerts.length === 0) return null;

    return (
        <div className={styles.stack}>
            {alerts.map((alert, idx) => (
                <div key={alert.id} className={styles.card} style={{ '--idx': idx }}>
                    <div className={styles.siren}>🚨</div>
                    <div className={styles.body}>
                        <div className={styles.title}>SPEED ALERT</div>
                        <div className={styles.message}>{alert.message}</div>
                        <div className={styles.meta}>
                            {alert.event?.driver_name} · {alert.event?.speed_kmph} kmph ·{' '}
                            {new Date(alert.triggered_at).toLocaleTimeString()}
                        </div>
                    </div>
                    <button
                        className={styles.dismiss}
                        onClick={() => dispatch({ type: 'DISMISS_ALERT', payload: alert.id })}
                        aria-label="Dismiss alert"
                    >
                        ✕
                    </button>
                    <div className={styles.progressBar}></div>
                </div>
            ))}
        </div>
    );
}
