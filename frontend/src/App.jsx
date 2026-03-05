import { DashboardProvider } from './context/DashboardContext';
import { useWebSocket } from './hooks/useWebSocket';
import Sidebar from './components/Sidebar';
import MetricsGrid from './components/MetricsGrid';
import VideoWidget from './components/VideoWidget';
import ChartsWidget from './components/ChartsWidget';
import LiveFeedTable from './components/LiveFeedTable';
import AlertBanner from './components/AlertBanner';
import RiskScoreToast from './components/RiskScoreToast';
import './index.css';

function DashboardApp() {
  // Initialize WebSocket connection (manages its own lifecycle)
  useWebSocket();

  return (
    <div className="layout">
      <Sidebar />

      <main className="main">
        {/* Top bar */}
        <header className="topbar">
          <div>
            <h1 className="page-title">Fleet Dashboard</h1>
            <p className="page-sub">Real-time driver monitoring · Auto-updating via WebSocket</p>
          </div>
          <div className="topbar-right">
            <span className="date-badge">
              {new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
        </header>

        {/* Content */}
        <div className="content">
          {/* KPI Row */}
          <MetricsGrid />

          {/* Middle row: video + live feed */}
          <div className="mid-row">
            <div className="video-col">
              <VideoWidget />
            </div>
            <div className="feed-col">
              <LiveFeedTable />
            </div>
          </div>

          {/* Charts row */}
          <div className="charts-row">
            <ChartsWidget />
          </div>
        </div>
      </main>

      {/* Floating overlays */}
      <AlertBanner />
      <RiskScoreToast />
    </div>
  );
}

export default function App() {
  return (
    <DashboardProvider>
      <DashboardApp />
    </DashboardProvider>
  );
}
