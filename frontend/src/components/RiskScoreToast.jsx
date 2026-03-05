import { useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import styles from './RiskScoreToast.module.css';

export default function RiskScoreToast() {
    const { state, dispatch } = useDashboard();
    const { riskToasts } = state;

    useEffect(() => {
        if (riskToasts.length === 0) return;
        const timer = setTimeout(() => {
            dispatch({ type: 'DISMISS_RISK_TOAST', payload: riskToasts[riskToasts.length - 1].id });
        }, 5000);
        return () => clearTimeout(timer);
    }, [riskToasts, dispatch]);

    if (riskToasts.length === 0) return null;

    return (
        <div className={styles.stack}>
            {riskToasts.map((toast) => (
                <div key={toast.id} className={styles.toast}>
                    <div className={styles.icon}>⚠️</div>
                    <div className={styles.body}>
                        <div className={styles.title}>Risk Score Updated</div>
                        <div className={styles.message}>{toast.message}</div>
                        <div className={styles.score}>New Score: <strong>{toast.trip?.risk_score}</strong></div>
                    </div>
                    <button
                        className={styles.dismiss}
                        onClick={() => dispatch({ type: 'DISMISS_RISK_TOAST', payload: toast.id })}
                        aria-label="Dismiss"
                    >
                        ✕
                    </button>
                    <div className={styles.progress}></div>
                </div>
            ))}
        </div>
    );
}
