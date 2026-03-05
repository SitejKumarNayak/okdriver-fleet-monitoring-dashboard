import { useDashboard } from '../context/DashboardContext';
import styles from './MetricsGrid.module.css';

const icons = {
    trips: '🚗',
    drivers: '👤',
    violations: '⚠️',
    risk: '📊',
};

export default function MetricsGrid() {
    const { state } = useDashboard();
    const { metrics } = state;

    const cards = [
        {
            label: 'Total Trips',
            value: metrics.total_trips,
            sub: `${metrics.active_trips} active`,
            icon: icons.trips,
            color: 'var(--accent)',
            className: styles.cardBlue,
        },
        {
            label: 'Live Drivers',
            value: metrics.live_drivers,
            sub: 'on the road',
            icon: icons.drivers,
            color: '#00e676',
            className: styles.cardGreen,
        },
        {
            label: 'Total Violations',
            value: metrics.total_violations,
            sub: 'cumulative',
            icon: icons.violations,
            color: '#ff6b35',
            className: styles.cardOrange,
        },
        {
            label: 'Avg Risk Score',
            value: metrics.avg_risk_score,
            sub: '/ 100 scale',
            icon: icons.risk,
            color: metrics.avg_risk_score >= 30 ? '#ff1744' : '#ffd740',
            className: metrics.avg_risk_score >= 30 ? styles.cardRed : styles.cardYellow,
        },
    ];

    return (
        <div className={styles.grid}>
            {cards.map((card) => (
                <div key={card.label} className={`${styles.card} ${card.className}`}>
                    <div className={styles.cardIcon}>{card.icon}</div>
                    <div className={styles.cardBody}>
                        <div className={styles.cardValue} style={{ color: card.color }}>
                            {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
                        </div>
                        <div className={styles.cardLabel}>{card.label}</div>
                        <div className={styles.cardSub}>{card.sub}</div>
                    </div>
                </div>
            ))}
        </div>
    );
}
