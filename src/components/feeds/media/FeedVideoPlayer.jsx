import { useEffect, useRef, useState, useCallback } from "react";
import styles from "./FeedVideoPlayer.module.css";
import { useI18n } from "../../../shared/contexts/I18nContext";

export default function FeedVideoPlayer({
  source,
  poster,
  alt = "Video de la publicación",
  onExpand,
  showExpandButton = true,
  controlsVariant = "full",
  variant = "inline",
  objectFit,
  initialTime = 0,
  onTimeSync,
  onPlayStateChange,
  onVideoElement,
  shouldPlay,
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const viewportRef = useRef(null);

  const userPausedRef = useRef(false);
  const isVisibleRef = useRef(false);
  const volumePopoverTimeoutRef = useRef(null);
  const hideControlsTimeoutRef = useRef(null);
  const isVolumeHoveredRef = useRef(false);
  const hasAppliedInitialTimeRef = useRef(false);
  const skipNextPauseSyncRef = useRef(false);
  const skipNextUserPausedMarkRef = useRef(false);
  const hasAutoPlayedOnceRef = useRef(false);

  const [volume, setVolume] = useState(0.72);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isVolumePopoverOpen, setIsVolumePopoverOpen] = useState(false);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [activePoster, setActivePoster] = useState(poster);
  const [controlsWidth, setControlsWidth] = useState(null);
  const [viewerViewportSize, setViewerViewportSize] = useState(null);
  const [videoAspectRatio, setVideoAspectRatio] = useState(16 / 9);

  const isViewer = variant === "viewer";
  const useCompactLabel = controlsVariant === "label";
  const autoPlayWhenVisible = variant === "inline" && !useCompactLabel;

  const computeViewerViewport = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerWidth = container.clientWidth ?? 0;
    const containerHeight = container.clientHeight ?? 0;

    if (!isViewer) {
      setViewerViewportSize(null);
      setControlsWidth(Math.max(0, containerWidth - 32));
      return;
    }

    const ratio = Number.isFinite(videoAspectRatio) && videoAspectRatio > 0 ? videoAspectRatio : 16 / 9;
    let viewportWidth = containerWidth;
    let viewportHeight = viewportWidth / ratio;

    if (viewportHeight > containerHeight) {
      viewportHeight = containerHeight;
      viewportWidth = viewportHeight * ratio;
    }

    // Evita re-renders por diferencias minúsculas (subpíxel).
    const roundedWidth = Math.max(0, Math.floor(viewportWidth));
    const roundedHeight = Math.max(0, Math.floor(viewportHeight));

    setViewerViewportSize({ width: roundedWidth, height: roundedHeight });
    setControlsWidth(Math.max(0, roundedWidth - 32));
  }, [isViewer, videoAspectRatio]);

  useEffect(() => {
    setActivePoster(poster);
    hasAppliedInitialTimeRef.current = false;
    hasAutoPlayedOnceRef.current = false;
    userPausedRef.current = false;
  }, [poster, source]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume;
    video.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    if (typeof onVideoElement === "function") {
      onVideoElement(videoRef.current);
    }
  }, [onVideoElement]);

  useEffect(() => {
    if (!containerRef.current) return;

    const observer = new ResizeObserver(() => {
      computeViewerViewport();
    });

    observer.observe(containerRef.current);
    computeViewerViewport();

    return () => observer.disconnect();
  }, [computeViewerViewport]);

  useEffect(() => {
    return () => {
      if (volumePopoverTimeoutRef.current) {
        clearTimeout(volumePopoverTimeoutRef.current);
      }
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
    };
  }, []);

  const requestPlay = useCallback(({ fromAutoplay = false } = {}) => {
    const video = videoRef.current;
    if (!video) return;

    if (fromAutoplay && autoPlayWhenVisible) {
      video.muted = true;
      setIsMuted(true);
    }

    const playPromise = video.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    } else if (fromAutoplay) {
      hasAutoPlayedOnceRef.current = true;
    }
    userPausedRef.current = false;
    setIsPlaying(true);

    if (playPromise?.then && fromAutoplay) {
      playPromise.then(() => {
        hasAutoPlayedOnceRef.current = true;
      });
    }
  }, [autoPlayWhenVisible]);

  const requestPause = useCallback(({ markUserPaused = true, syncPlayState = true } = {}) => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = markUserPaused;
      setIsPlaying(false);
      return;
    }

    skipNextUserPausedMarkRef.current = !markUserPaused;
    skipNextPauseSyncRef.current = !syncPlayState;
    video.pause();
    userPausedRef.current = markUserPaused;
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!autoPlayWhenVisible || !containerRef.current || isViewer) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const mostlyVisible = entry.intersectionRatio >= 0.4;
          isVisibleRef.current = mostlyVisible;

          if (!videoRef.current) return;

          if (mostlyVisible && !userPausedRef.current && !hasAutoPlayedOnceRef.current) {
            requestPlay({ fromAutoplay: true });
          }
        });
      },
      { threshold: [0.1, 0.4, 0.88, 1] }
    );

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [autoPlayWhenVisible, isViewer, requestPlay]);

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;

    const videoDuration = Number.isFinite(videoRef.current.duration)
      ? videoRef.current.duration
      : 0;
    setDuration(videoDuration);

    // Ajusta el área interactiva al aspecto real del vídeo.
    const intrinsicWidth = videoRef.current.videoWidth;
    const intrinsicHeight = videoRef.current.videoHeight;
    if (intrinsicWidth && intrinsicHeight) {
      setVideoAspectRatio(intrinsicWidth / intrinsicHeight);
    }

    if (Number.isFinite(initialTime) && !hasAppliedInitialTimeRef.current) {
      const clampedInitialTime = Math.min(initialTime, videoDuration || initialTime);
      if (clampedInitialTime > 0) {
        videoRef.current.currentTime = clampedInitialTime;
        setCurrentTime(clampedInitialTime);
      }
      hasAppliedInitialTimeRef.current = true;
    }

    const shouldAutoPlay =
      typeof shouldPlay === "boolean"
        ? shouldPlay
        : isViewer || (autoPlayWhenVisible && isVisibleRef.current);

    if (shouldAutoPlay) {
      requestPlay({ fromAutoplay: false });
    }
  };

  const handleTogglePlay = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      requestPlay();
    } else {
      requestPause({ markUserPaused: true, syncPlayState: true });
    }
  };

  const handleVolumeChangeInternal = (nextVolume) => {
    const video = videoRef.current;
    if (!video) return;

    const normalizedVolume = Math.min(1, Math.max(0, nextVolume));
    const shouldMute = normalizedVolume === 0;

    setVolume(normalizedVolume);
    setIsMuted(shouldMute);
    video.volume = normalizedVolume;
    video.muted = shouldMute;
  };

  const openVolumePopover = () => {
    if (volumePopoverTimeoutRef.current) {
      clearTimeout(volumePopoverTimeoutRef.current);
    }
    setIsVolumePopoverOpen(true);
  };

  const scheduleVolumePopoverClose = () => {
    if (isVolumeHoveredRef.current) return;
    if (volumePopoverTimeoutRef.current) {
      clearTimeout(volumePopoverTimeoutRef.current);
    }
    volumePopoverTimeoutRef.current = setTimeout(() => {
      setIsVolumePopoverOpen(false);
    }, 140);
  };

  const handleVolumeMouseEnter = () => {
    isVolumeHoveredRef.current = true;
    openVolumePopover();
  };

  const handleVolumeMouseLeave = () => {
    isVolumeHoveredRef.current = false;
    scheduleVolumePopoverClose();
  };

  const handleVolumeFocus = () => {
    isVolumeHoveredRef.current = true;
    openVolumePopover();
  };

  const handleVolumeBlur = () => {
    isVolumeHoveredRef.current = false;
    scheduleVolumePopoverClose();
  };

  const handleVolumeSlider = (event) => {
    const nextVolume = Number(event.target.value);
    if (!Number.isFinite(nextVolume)) return;
    handleVolumeChangeInternal(nextVolume);
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted || volume === 0) {
      const restoredVolume = volume === 0 ? 1 : Math.max(volume, 0.3);
      setVolume(restoredVolume);
      setIsMuted(false);
      video.volume = restoredVolume;
      video.muted = false;
    } else {
      setIsMuted(true);
      video.muted = true;
    }

    openVolumePopover();
  };

  const handlePlay = () => {
    setIsPlaying(true);
    userPausedRef.current = false;
    if (activePoster) {
      setActivePoster(undefined);
    }
    if (typeof onPlayStateChange === "function") {
      onPlayStateChange(true);
    }
  };

  const handlePause = () => {
    if (videoRef.current?.ended) return;
    setIsPlaying(false);
    if (skipNextUserPausedMarkRef.current) {
      skipNextUserPausedMarkRef.current = false;
    } else {
      userPausedRef.current = true;
    }
    if (skipNextPauseSyncRef.current) {
      skipNextPauseSyncRef.current = false;
      return;
    }
    if (typeof onPlayStateChange === "function") {
      onPlayStateChange(false);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    userPausedRef.current = false;
    if (typeof onPlayStateChange === "function") {
      onPlayStateChange(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (typeof onTimeSync === "function") {
        onTimeSync(videoRef.current.currentTime);
      }
      if (!Number.isFinite(duration) || duration === 0) {
        const videoDuration = Number.isFinite(videoRef.current.duration)
          ? videoRef.current.duration
          : 0;
        if (videoDuration) {
          setDuration(videoDuration);
        }
      }
    }
  };

  const handleSeek = (event) => {
    const { value } = event.target;
    const nextTime = Number(value);
    if (!videoRef.current || !Number.isFinite(nextTime)) return;

    videoRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
    if (typeof onTimeSync === "function") {
      onTimeSync(nextTime);
    }
  };

  const handleExpand = (event) => {
    if (!onExpand) return;
    if (videoRef.current) {
      requestPause({ markUserPaused: false, syncPlayState: false });
    }
    onExpand(event);
  };

  const resetControlsVisibility = useCallback(() => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current);
    }

    setAreControlsVisible(true);

    if (isPlaying) {
      hideControlsTimeoutRef.current = setTimeout(() => {
        setAreControlsVisible(false);
      }, 2600);
    }
  }, [isPlaying]);

  const handleMouseActivity = () => {
    resetControlsVisibility();
  };

  useEffect(() => {
    if (isPlaying) {
      resetControlsVisibility();
    } else {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current);
      }
      setAreControlsVisible(true);
    }
  }, [isPlaying, resetControlsVisibility]);

  useEffect(() => {
    if (!videoRef.current) return;
    if (!Number.isFinite(initialTime)) return;

    const videoDuration = Number.isFinite(videoRef.current.duration)
      ? videoRef.current.duration
      : initialTime;
    const clampedTime = Math.min(initialTime, videoDuration || initialTime);

    if (Math.abs(clampedTime - videoRef.current.currentTime) > 0.45) {
      videoRef.current.currentTime = clampedTime;
      setCurrentTime(clampedTime);
    }
  }, [initialTime]);

  useEffect(() => {
    if (typeof shouldPlay !== "boolean") return;
    if (!videoRef.current) return;

    if (shouldPlay) {
      if (videoRef.current.ended) {
        videoRef.current.currentTime = 0;
      }
      requestPlay();
    } else {
      requestPause();
    }
  }, [requestPause, requestPlay, shouldPlay]);

  const wrapperClassName = [
    styles.videoWrapper,
    isViewer ? styles.viewerVariant : styles.inlineVariant,
  ]
    .filter(Boolean)
    .join(" ");

  const videoClassNames = [
    styles.videoElement,
    isViewer ? styles.viewerVideo : styles.inlineVideo,
  ]
    .filter(Boolean)
    .join(" ");

  const controlBarClassNames = [
    styles.controlBar,
    isViewer ? styles.viewerControls : styles.inlineControls,
    !areControlsVisible && isPlaying ? styles.controlBarHidden : null,
  ]
    .filter(Boolean)
    .join(" ");

  const formatTime = (timeInSeconds) => {
    if (!Number.isFinite(timeInSeconds)) return "0:00";
    const totalSeconds = Math.max(0, Math.floor(timeInSeconds));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const paddedSeconds = seconds < 10 ? `0${seconds}` : seconds;
    return `${minutes}:${paddedSeconds}`;
  };

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const displayedVolume = isMuted ? 0 : volume;
  const volumeProgress = Math.min(100, Math.max(0, displayedVolume * 100));
  const hasEnded = duration > 0 && currentTime >= duration - 0.05;
  const isCollapseButton = isViewer;
  const { t } = useI18n();
  const expandLabel = isCollapseButton ? t("aria.collapseViewer", {}, "Cerrar visor") : t("aria.expandVideo", {}, "Ampliar video");
  const expandIcon = isCollapseButton
    ? "fa-down-left-and-up-right-to-center"
    : "fa-up-right-and-down-left-from-center";

  const viewportStyle =
    isViewer && viewerViewportSize
      ? { width: `${viewerViewportSize.width}px`, height: `${viewerViewportSize.height}px` }
      : undefined;
  const videoStyle = objectFit ? { objectFit } : undefined;

  const labelContent = (
    <span className={styles.videoLabel}>
      <i className="fa-solid fa-video" aria-hidden="true"></i>
      <span>{t("common.video", {}, "video")}</span>
    </span>
  );

  return (
    <div
      className={wrapperClassName}
      ref={containerRef}
      onMouseMove={handleMouseActivity}
      onMouseEnter={handleMouseActivity}
      onClick={handleMouseActivity}
      onTouchStart={handleMouseActivity}
    >
      <div className={styles.viewport} ref={viewportRef} style={viewportStyle} data-testid="feed-video-viewport">
        <video
          ref={videoRef}
          className={videoClassNames}
          src={source}
          poster={activePoster}
          preload="auto"
          playsInline
          muted={isMuted}
          onLoadedMetadata={handleLoadedMetadata}
          onTimeUpdate={handleTimeUpdate}
          onPlay={handlePlay}
          onPause={handlePause}
          onEnded={handleEnded}
          aria-label={alt}
          style={videoStyle}
        />
        {useCompactLabel ? (
          onExpand ? (
            <button
              type="button"
              className={styles.videoOverlayButton}
              onClick={handleExpand}
              aria-label={t("media.openVideoLabel", {}, "Abrir video")}
            >
              {labelContent}
            </button>
          ) : (
            <div className={styles.videoOverlayStatic} aria-hidden="true">
              {labelContent}
            </div>
          )
        ) : (
          <div
            data-testid="feed-video-controls"
            className={controlBarClassNames}
            onClick={(event) => event.stopPropagation()}
            style={controlsWidth ? { "--control-bar-width": `${controlsWidth}px` } : undefined}
          >
            <div className={styles.controlsGroup}>
              <button
                type="button"
                className={styles.controlButton}
                onClick={() => {
                  if (hasEnded) {
                    if (videoRef.current) {
                      videoRef.current.currentTime = 0;
                    }
                    requestPlay();
                    return;
                  }
                  handleTogglePlay();
                }}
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
                  onChange={handleSeek}
                  className={styles.timeline}
                  style={{
                    background: `linear-gradient(90deg, var(--color-brand-primary) 0%, var(--color-brand-primary) ${progress}%, var(--color-control-track) ${progress}%, var(--color-control-track) 100%)`,
                  }}
                  aria-label={t('media.videoProgressBar', {}, 'Barra de progreso del video')}
                />
                <div className={styles.timeMarker}>
                  <span className={styles.timeValue}>{formatTime(currentTime)}</span>
                  <span className={styles.separator}>/</span>
                  <span className={styles.timeValue}>{formatTime(duration || 0)}</span>
                </div>
              </div>
            </div>
            <div className={styles.controlsGroup}>
              <div
                className={styles.volumeControl}
                onMouseEnter={handleVolumeMouseEnter}
                onMouseLeave={handleVolumeMouseLeave}
                onFocus={handleVolumeFocus}
                onBlur={handleVolumeBlur}
              >
                <button
                  type="button"
                  className={styles.controlButton}
                  onClick={handleToggleMute}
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
                    onChange={handleVolumeSlider}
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
                aria-label={t("media.videoSettingsUnavailableLabel", {}, "Configuración del video (no disponible)")}
                title={t("media.settingsLabel", {}, "Configuración")}
              >
                <i className={`fa-solid fa-gear ${styles.icon}`} aria-hidden="true"></i>
              </button>
              {showExpandButton ? (
                <button
                  type="button"
                  className={`${styles.controlButton} ${styles.expandButton}`.trim()}
                  onClick={handleExpand}
                  aria-label={expandLabel}
                  title={expandLabel}
                >
                  <i
                    className={`fa-solid ${expandIcon} ${styles.icon}`}
                    aria-hidden="true"
                  ></i>
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
