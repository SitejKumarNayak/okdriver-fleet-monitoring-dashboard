import { useDashboard } from '../context/DashboardContext';
import styles from './LiveFeedTable.module.css';

const EVENT_COLORS = {
    SPEEDING: '#ff1744',
    HARSH_BRAKING: '#ff6b35',
    DROWSINESS: '#ffd740',
};

const EVENT_ICONS = {
    SPEEDING: '🚨',
    HARSH_BRAKING: '⚡',
    DROWSINESS: '😴',
};

function formatTs(ts) {
    if (!ts) return '—';
    return new Date(ts).toLocaleTimeString();
}

export default function LiveFeedTable() {
    const { state } = useDashboard();
    const { events } = state;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3 className={styles.title}>📡 Live Event Feed</h3>
                <span className={styles.count}>{events.length} recent</span>
            </div>

            <div className={styles.tableWrapper}>
                {events.length === 0 ? (
                    <div className={styles.empty}>
                        <span>Waiting for events…</span>
                    </div>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Driver</th>
                                <th>Event</th>
                                <th>Speed</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((event, idx) => (
                                <tr
                                    key={event.id || idx}
                                    className={`${styles.row} ${idx === 0 ? styles.rowNew : ''}`}
                                    style={{ '--row-color': EVENT_COLORS[event.event_type] || '#888' }}
                                >
                                    <td className={styles.time}>{formatTs(event.timestamp)}</td>
                                    <td className={styles.driver}>{event.driver_name || '—'}</td>
                                    <td>
                                        <span
                                            className={styles.badge}
                                            style={{ background: `${EVENT_COLORS[event.event_type]}22`, color: EVENT_COLORS[event.event_type] }}
                                        >
                                            {EVENT_ICONS[event.event_type]} {event.event_type?.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className={styles.speed} style={{ color: event.speed_kmph > 80 ? '#ff1744' : 'var(--text)' }}>
                                        {event.speed_kmph} <span className={styles.unit}>kmph</span>
                                        {event.speed_kmph > 80 && <span className={styles.alertDot}></span>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
