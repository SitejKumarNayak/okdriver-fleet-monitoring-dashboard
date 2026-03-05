import styles from './VideoWidget.module.css';

// A looping dashcam driving video from YouTube (no-cookie embed)
const VIDEO_SRC =
    'https://www.youtube-nocookie.com/embed/ydYDqZQpim8?autoplay=1&mute=1&loop=1&playlist=ydYDqZQpim8&controls=0&modestbranding=1';

export default function VideoWidget() {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <span className={styles.liveDot}></span>
                <span className={styles.liveLabel}>LIVE</span>
                <span className={styles.vehicleLabel}>Vehicle: MH-12-AB-1234</span>
            </div>

            <div className={styles.videoWrapper}>
                <iframe
                    src={VIDEO_SRC}
                    title="Live Dashcam Feed"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                    frameBorder="0"
                    className={styles.iframe}
                />
                <div className={styles.overlay}>
                    <div className={styles.overlayTop}>
                        <span className={styles.camId}>CAM-01</span>
                    </div>
                    <div className={styles.overlayBottom}>
                        <span>📍 NH-48, Mumbai–Pune Expressway</span>
                        <span className={styles.timestamp}>{new Date().toLocaleTimeString()}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
