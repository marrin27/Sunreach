import { useI18n } from "@/i18n/I18nContext";
import styles from "./PostVideoControls.module.css";
import { formatVideoTime } from "../PostVideoPlayer/PostVideoPlayer.utils";

/**
 * Renders the custom controls for `PostVideoPlayer`.
 *
 * This component is intentionally stateless: playback, volume, timeline, and
 * visibility state live in the player so inline and viewer variants share the
 * same control surface.
 *
 * @param {object} props
 * @param {string} props.className Control bar class name.
 * @param {number|null} props.controlsWidth Width used for CSS sizing.
 * @param {number} props.currentTime Current playback time in seconds.
 * @param {number} props.displayedVolume Volume shown in the slider.
 * @param {number} props.duration Video duration in seconds.
 * @param {string} props.expandIcon FontAwesome icon for expand/collapse.
 * @param {string} props.expandLabel Accessible expand/collapse label.
 * @param {boolean} props.hasEnded Whether playback reached the end.
 * @param {boolean} props.isMuted Whether audio is muted.
 * @param {boolean} props.isPlaying Whether video is currently playing.
 * @param {boolean} props.isVolumePopoverOpen Whether the volume slider is open.
 * @param {Function} props.onExpand Expand/collapse handler.
 * @param {Function} props.onRestart Restart handler.
 * @param {Function} props.onSeek Timeline change handler.
 * @param {Function} props.onToggleMute Mute toggle handler.
 * @param {Function} props.onTogglePlay Play/pause handler.
 * @param {Function} props.onVolumeBlur Volume control blur handler.
 * @param {Function} props.onVolumeChange Volume slider handler.
 * @param {Function} props.onVolumeFocus Volume control focus handler.
 * @param {Function} props.onVolumeMouseEnter Volume hover-open handler.
 * @param {Function} props.onVolumeMouseLeave Volume hover-close handler.
 * @param {number} props.progress Timeline progress percentage.
 * @param {boolean} props.showExpandButton Whether expand button is visible.
 * @param {number} props.volume Raw volume value.
 * @param {number} props.volumeProgress Volume progress percentage.
 * @returns {import("react").ReactElement} Video controls.
 */
/**
 * Exported frontend helper for PostVideoControls.
 * @returns {*} Module-specific result.
 */
export default function PostVideoControls({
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
      data-testid="post-video-controls"
      className={className}
      onClick={(event) => event.stopPropagation()}
      style={controlsWidth ? { "--control-bar-width": `${controlsWidth}px` } : undefined}
    >
      <div className={styles.controlsGroup}>
        <button
          type="button"
          className={styles.controlButton}
          onClick={hasEnded ? onRestart : onTogglePlay}
          aria-label={isPlaying ? "Pause video" : "Play video"}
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
            aria-label={t("media.videoProgressBar", {}, "Video progress bar")}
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
            aria-label={isMuted || volume === 0 ? "Enable sound" : "Mute video"}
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
              aria-label={t("media.volumeControlLabel", {}, "Volume control")}
            />
            <span className={styles.volumeValue}>{Math.round(displayedVolume * 100)}%</span>
          </div>
        </div>
        <button
          type="button"
          className={styles.controlButton}
          aria-label={t("media.videoSettingsUnavailableLabel", {}, "Video settings (unavailable)")}
          title={t("media.settingsLabel", {}, "Settings")}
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
