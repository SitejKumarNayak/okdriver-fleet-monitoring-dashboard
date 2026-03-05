import { useMemo } from 'react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useDashboard } from '../context/DashboardContext';
import styles from './ChartsWidget.module.css';

const COLORS = {
    SPEEDING: '#ff1744',
    HARSH_BRAKING: '#ff6b35',
    DROWSINESS: '#ffd740',
};

function formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

export default function ChartsWidget() {
    const { state } = useDashboard();
    const { events, metrics } = state;

    // ── Line chart: events per minute (bucket by minute) ──────────────────────
    const lineData = useMemo(() => {
        const buckets = {};
        [...events].reverse().forEach((e) => {
            const key = formatTime(e.timestamp);
            buckets[key] = (buckets[key] || 0) + 1;
        });
        return Object.entries(buckets)
            .slice(-10)
            .map(([time, count]) => ({ time, count }));
    }, [events]);

    // ── Pie chart: violation type breakdown ───────────────────────────────────
    const pieData = useMemo(() => {
        const bd = metrics.violation_breakdown;
        return Object.entries(bd)
            .filter(([, v]) => v > 0)
            .map(([name, value]) => ({ name: name.replace('_', ' '), value, key: name }));
    }, [metrics.violation_breakdown]);

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload?.length) {
            return (
                <div className={styles.tooltip}>
                    <div className={styles.tooltipLabel}>{label}</div>
                    <div className={styles.tooltipValue}>{payload[0].value} events</div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className={styles.container}>
            {/* Line Chart */}
            <div className={styles.chart}>
                <h3 className={styles.chartTitle}>📈 Events Over Time</h3>
                {lineData.length === 0 ? (
                    <div className={styles.empty}>Waiting for events…</div>
                ) : (
                    <ResponsiveContainer width="100%" height={180}>
                        <LineChart data={lineData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                            <XAxis dataKey="time" tick={{ fill: '#8b949e', fontSize: 10 }} />
                            <YAxis tick={{ fill: '#8b949e', fontSize: 10 }} allowDecimals={false} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line
                                type="monotone"
                                dataKey="count"
                                stroke="var(--accent)"
                                strokeWidth={2}
                                dot={{ fill: 'var(--accent)', r: 3 }}
                                activeDot={{ r: 5 }}
                                isAnimationActive
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>

            {/* Pie Chart */}
            <div className={styles.chart}>
                <h3 className={styles.chartTitle}>🥧 Violation Breakdown</h3>
                {pieData.length === 0 ? (
                    <div className={styles.empty}>No violations yet…</div>
                ) : (
                    <ResponsiveContainer width="100%" height={180}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={45}
                                outerRadius={70}
                                paddingAngle={4}
                                dataKey="value"
                                isAnimationActive
                            >
                                {pieData.map((entry) => (
                                    <Cell key={entry.key} fill={COLORS[entry.key] || '#888'} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value, name) => [value, name]}
                                contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8 }}
                                labelStyle={{ color: 'var(--text)' }}
                                itemStyle={{ color: 'var(--text-muted)' }}
                            />
                            <Legend
                                iconType="circle"
                                iconSize={8}
                                formatter={(value) => (
                                    <span style={{ color: '#8b949e', fontSize: '0.7rem' }}>{value}</span>
                                )}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
