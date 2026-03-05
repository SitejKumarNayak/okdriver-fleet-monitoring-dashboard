import { useDashboard } from '../context/DashboardContext';
import styles from './Sidebar.module.css';

const NAV_ITEMS = [
    { icon: '📊', label: 'Dashboard', active: true },
    { icon: '🚗', label: 'Trips', active: false },
    { icon: '📈', label: 'Analytics', active: false },
    { icon: '🔔', label: 'Alerts', active: false },
    { icon: '⚙️', label: 'Settings', active: false },
];

export default function Sidebar() {
    const { state } = useDashboard();
    const { connected } = state;

    return (
        <aside className={styles.sidebar}>
            {/* Brand */}
            <div className={styles.brand}>
                <div className={styles.logo}>
                    <span className={styles.logoIcon}>🚗</span>
                    <span className={styles.logoText}>ok<span className={styles.logoBold}>Driver</span></span>
                </div>
                <div className={styles.tagline}>Fleet Monitor</div>
            </div>

            {/* Connection status */}
            <div className={`${styles.connStatus} ${connected ? styles.connected : styles.disconnected}`}>
                <span className={styles.connDot}></span>
                <span>{connected ? 'Live Connected' : 'Connecting…'}</span>
            </div>

            {/* Nav items */}
            <nav className={styles.nav}>
                {NAV_ITEMS.map((item) => (
                    <div
                        key={item.label}
                        className={`${styles.navItem} ${item.active ? styles.navActive : ''}`}
                    >
                        <span className={styles.navIcon}>{item.icon}</span>
                        <span className={styles.navLabel}>{item.label}</span>
                        {item.active && <span className={styles.activePill}></span>}
                    </div>
                ))}
            </nav>

            {/* Footer */}
            <div className={styles.footer}>
                <div className={styles.version}>v1.0.0 · Assignment Build</div>
            </div>
        </aside>
    );
}
