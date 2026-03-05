import { createContext, useContext, useReducer } from 'react';

const DashboardContext = createContext(null);

const initialState = {
    metrics: {
        total_trips: 0,
        active_trips: 0,
        live_drivers: 0,
        total_violations: 0,
        avg_risk_score: 0,
        violation_breakdown: { SPEEDING: 0, HARSH_BRAKING: 0, DROWSINESS: 0 },
    },
    events: [],        // last 20 events (for LiveFeedTable + charts)
    trips: [],         // all trips (for stats)
    alerts: [],        // critical_alert notifications
    riskToasts: [],    // risk_score_updated notifications
    connected: false,
};

function reducer(state, action) {
    switch (action.type) {

        case 'WS_CONNECTED':
            return { ...state, connected: true };

        case 'WS_DISCONNECTED':
            return { ...state, connected: false };

        case 'WS_INIT': {
            const data = action.payload;
            return {
                ...state,
                metrics: {
                    total_trips: data.total_trips || 0,
                    active_trips: data.active_trips || 0,
                    live_drivers: data.live_drivers || 0,
                    total_violations: data.total_violations || 0,
                    avg_risk_score: data.avg_risk_score || 0,
                    violation_breakdown: data.violation_breakdown || initialState.metrics.violation_breakdown,
                },
                events: data.recent_events || [],
                trips: data.trips || [],
            };
        }

        case 'WS_NEW_EVENT': {
            const newEvent = action.payload;
            const updatedViolations = state.metrics.total_violations + 1;
            const updatedBreakdown = {
                ...state.metrics.violation_breakdown,
                [newEvent.event_type]: (state.metrics.violation_breakdown[newEvent.event_type] || 0) + 1,
            };

            // Keep only last 20 events
            const updatedEvents = [newEvent, ...state.events].slice(0, 20);

            return {
                ...state,
                metrics: {
                    ...state.metrics,
                    total_violations: updatedViolations,
                    violation_breakdown: updatedBreakdown,
                },
                events: updatedEvents,
            };
        }

        case 'WS_CRITICAL_ALERT': {
            const alert = { ...action.payload, id: Date.now() };
            return {
                ...state,
                alerts: [alert, ...state.alerts].slice(0, 5),
            };
        }

        case 'DISMISS_ALERT': {
            return {
                ...state,
                alerts: state.alerts.filter((a) => a.id !== action.payload),
            };
        }

        case 'WS_RISK_UPDATED': {
            const { trip } = action.payload;
            const updatedToast = { ...action.payload, id: Date.now() };

            // Update trip risk score in list
            const updatedTrips = state.trips.map((t) =>
                t.id === trip.id ? { ...t, risk_score: trip.risk_score } : t
            );

            // Recalculate avg risk
            const avg = updatedTrips.length
                ? updatedTrips.reduce((sum, t) => sum + (t.risk_score || 0), 0) / updatedTrips.length
                : 0;

            return {
                ...state,
                trips: updatedTrips,
                metrics: { ...state.metrics, avg_risk_score: parseFloat(avg.toFixed(1)) },
                riskToasts: [updatedToast, ...state.riskToasts].slice(0, 3),
            };
        }

        case 'DISMISS_RISK_TOAST': {
            return {
                ...state,
                riskToasts: state.riskToasts.filter((t) => t.id !== action.payload),
            };
        }

        default:
            return state;
    }
}

export function DashboardProvider({ children }) {
    const [state, dispatch] = useReducer(reducer, initialState);
    return (
        <DashboardContext.Provider value={{ state, dispatch }}>
            {children}
        </DashboardContext.Provider>
    );
}

export function useDashboard() {
    const ctx = useContext(DashboardContext);
    if (!ctx) throw new Error('useDashboard must be used within DashboardProvider');
    return ctx;
}
