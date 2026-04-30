import { useI18n } from "../../../shared/contexts/I18nContext";
import styles from "./FeedVideoControls.module.css";
import { formatVideoTime } from "./FeedVideoPlayer.utils";

export default function FeedVideoControls({
  className,
  controlsWidth,
  currentTime,
  displayedVolume,
  duration,
  expandIcon,
  expandLabel,
  hasEnded,
  isMuted,
  isPlaying,
  isVolumePopoverOpen,
  onExpand,
  onRestart,
  onSeek,
  onToggleMute,
  onTogglePlay,
  onVolumeBlur,
  onVolumeChange,
  onVolumeFocus,
  onVolumeMouseEnter,
  onVolumeMouseLeave,
  progress,
  showExpandButton,
  volume,
  volumeProgress,
}) {
  const { t } = useI18n();

  return (
    <div
      data-testid="feed-video-controls"
      className={className}
      onClick={(event) => event.stopPropagation()}
      style={controlsWidth ? { "--control-bar-width": `${controlsWidth}px` } : undefined}
    >
      <div className={styles.controlsGroup}>
        <button
          type="button"
          className={styles.controlButton}
          onClick={hasEnded ? onRestart : onTogglePlay}
          aria-label={isPlaying ? "Pausar video" : "Reproducir video"}
        >
          <i
            className={`fa-solid ${hasEnded ? "fa-rotate-left" : isPlaying ? "fa-pause" : "fa-play"} ${styles.icon}`}
            aria-hidden="true"
          ></i>
        </button>
        <div className={styles.timelineWrapper}>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={currentTime}
            onChange={onSeek}
            className={styles.timeline}
            style={{
              background: `linear-gradient(90deg, var(--color-brand-primary) 0%, var(--color-brand-primary) ${progress}%, var(--color-control-track) ${progress}%, var(--color-control-track) 100%)`,
            }}
            aria-label={t("media.videoProgressBar", {}, "Barra de progreso del video")}
          />
          <div className={styles.timeMarker}>
            <span className={styles.timeValue}>{formatVideoTime(currentTime)}</span>
            <span className={styles.separator}>/</span>
            <span className={styles.timeValue}>{formatVideoTime(duration || 0)}</span>
          </div>
        </div>
      </div>
      <div className={styles.controlsGroup}>
        <div
          className={styles.volumeControl}
          onMouseEnter={onVolumeMouseEnter}
          onMouseLeave={onVolumeMouseLeave}
          onFocus={onVolumeFocus}
          onBlur={onVolumeBlur}
        >
          <button
            type="button"
            className={styles.controlButton}
            onClick={onToggleMute}
            aria-label={isMuted || volume === 0 ? "Activar sonido" : "Silenciar video"}
          >
            <i
              className={`fa-solid ${
                isMuted || volume === 0 ? "fa-volume-xmark" : "fa-volume-high"
              } ${styles.icon}`}
              aria-hidden="true"
            ></i>
          </button>
          <div
            className={`${styles.volumeSliderWrapper} ${
              isVolumePopoverOpen ? styles.volumeSliderOpen : ""
            }`.trim()}
          >
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={displayedVolume}
              onChange={onVolumeChange}
              className={styles.volumeSlider}
              style={{
                background: `linear-gradient(90deg, var(--color-brand-primary) 0%, var(--color-brand-primary) ${volumeProgress}%, var(--color-control-track) ${volumeProgress}%, var(--color-control-track) 100%)`,
              }}
              aria-label={t("media.volumeControlLabel", {}, "Control de volumen")}
            />
            <span className={styles.volumeValue}>{Math.round(displayedVolume * 100)}%</span>
          </div>
        </div>
        <button
          type="button"
          className={styles.controlButton}
          aria-label={t("media.videoSettingsUnavailableLabel", {}, "Configuracion del video (no disponible)")}
          title={t("media.settingsLabel", {}, "Configuracion")}
        >
          <i className={`fa-solid fa-gear ${styles.icon}`} aria-hidden="true"></i>
        </button>
        {showExpandButton ? (
          <button
            type="button"
            className={`${styles.controlButton} ${styles.expandButton}`.trim()}
            onClick={onExpand}
            aria-label={expandLabel}
            title={expandLabel}
          >
            <i className={`fa-solid ${expandIcon} ${styles.icon}`} aria-hidden="true"></i>
          </button>
        ) : null}
      </div>
    </div>
  );
}
