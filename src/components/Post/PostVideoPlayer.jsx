import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./PostVideoPlayer.module.css";

export default function PostVideoPlayer({
  source,
  poster,
  alt = "Video de la publicación",
  autoPlay = false,
  autoPlayWhenVisible = false,
  initialState = {},
  onExpand,
  onStateChange,
  className,
  videoClassName,
  controlsClassName,
  onMediaReady,
  showExpandButton = true,
  variant = "inline",
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);
  const isVisibleRef = useRef(false);
  const lastLocalTimeRef = useRef(initialState?.currentTime ?? 0);
  const volumePopoverTimeoutRef = useRef(null);
  const isVolumeHoveredRef = useRef(false);
  const hideControlsTimeoutRef = useRef(null);
  const lastVolumeRef = useRef(
    Number.isFinite(initialState.volume) && initialState.volume > 0
      ? Math.min(1, Math.max(0, initialState.volume))
      : 0.72
  );

  const [volume, setVolume] = useState(() => {
    const baseVolume = Number.isFinite(initialState.volume)
      ? initialState.volume
      : 0.72;
    return Math.min(1, Math.max(0, baseVolume));
  });
  const [isMuted, setIsMuted] = useState(() => initialState.isMuted ?? false);
  const [isPlaying, setIsPlaying] = useState(() => initialState.isPlaying ?? false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(() => initialState.currentTime ?? 0);
  const [isVolumePopoverOpen, setIsVolumePopoverOpen] = useState(false);
  const [areControlsVisible, setAreControlsVisible] = useState(true);
  const [activePoster, setActivePoster] = useState(poster);
  const hasEnded = duration > 0 && currentTime >= duration - 0.05;
  const [controlsWidth, setControlsWidth] = useState(null);

  useEffect(() => {
    if (videoRef.current && onMediaReady) {
      onMediaReady(videoRef.current);
    }

    if (!videoRef.current) return undefined;

    const updateControlsWidth = () => {
      const measuredWidth = videoRef.current?.clientWidth ?? 0;
      if (!measuredWidth) return;
      const adjustedWidth = Math.max(0, measuredWidth - 20);
      setControlsWidth(adjustedWidth);
    };

    const resizeObserver = new ResizeObserver(updateControlsWidth);
    resizeObserver.observe(videoRef.current);
    updateControlsWidth();

    return () => resizeObserver.disconnect();
  }, [onMediaReady, source]);

  useEffect(() => {
    const hasProgress = (initialState?.currentTime ?? 0) > 0 || initialState?.hasPlayed;

    if (initialState?.isPlaying && hasProgress) {
      setActivePoster(undefined);
      return;
    }

    setActivePoster(poster);
  }, [initialState?.currentTime, initialState?.hasPlayed, initialState?.isPlaying, poster, source]);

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

  const persistState = (customState = {}) => {
    if (!videoRef.current) return;
    const snapshot = {
      currentTime: videoRef.current.currentTime,
      // La fuente de verdad de isPlaying es siempre el propio elemento <video>
      isPlaying: !videoRef.current.paused,
      volume: customState.volume ?? volume,
      isMuted: customState.isMuted ?? isMuted,
      hasPlayed:
        customState.hasPlayed ??
        (videoRef.current.currentTime > 0 ||
          !(videoRef.current.paused || videoRef.current.ended)),
    };

    onStateChange?.(snapshot);
  };

  const requestPlay = () => {
    const video = videoRef.current;
    if (!video) return;

    const playPromise = video.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
    userPausedRef.current = false;
    setIsPlaying(true);
  };

  const requestPause = () => {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    userPausedRef.current = true;
    setIsPlaying(false);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume;
    video.muted = isMuted;
  }, [volume, isMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const { volume: initialVolume, isMuted: initialMuted, isPlaying: initialPlaying } =
      initialState ?? {};

    if (Number.isFinite(initialVolume)) {
      const safeVolume = Math.min(1, Math.max(0, initialVolume));
      lastVolumeRef.current = safeVolume || lastVolumeRef.current;
      setVolume(safeVolume);
      setIsMuted(initialMuted ?? safeVolume === 0);
      video.volume = safeVolume;
      video.muted = initialMuted ?? safeVolume === 0;
    }

    // dentro del useEffect que procesa initialState:
    if (variant !== "viewer" && typeof initialPlaying === "boolean") {
      setIsPlaying(initialPlaying);
      userPausedRef.current = !initialPlaying;
    }

  }, [initialState, variant]);

  useEffect(() => {
    if (variant === "viewer") return; // ← NUEVA LÍNEA CLAVE
    const video = videoRef.current;
    if (!video || initialState?.currentTime == null) return;

    const currentVideoTime = video.currentTime ?? 0;
    const lastLocalTime = lastLocalTimeRef.current ?? 0;
    const nextTime = initialState.currentTime;

    // Evitamos reposicionar el vídeo cuando el propio reproductor
    // ya ha emitido el estado —ese bucle era el causante de los
    // tirones en el visor de PostMedia.
    if (Math.abs(nextTime - lastLocalTime) < 0.12 || Math.abs(nextTime - currentVideoTime) < 0.12) {
      return;
    }

    const applyTime = () => {
      try {
        video.currentTime = nextTime;
        lastLocalTimeRef.current = nextTime;
        setCurrentTime(nextTime);
      } catch (error) {
        console.warn("No se pudo actualizar el tiempo del video", error);
      }
    };

    if (video.readyState >= 1) {
      applyTime();
    } else {
      video.addEventListener("loadedmetadata", applyTime, { once: true });
    }
  }, [initialState?.currentTime, source, variant]);

  useEffect(() => {
    if (variant === "viewer") return undefined; // ← FIX: nunca autogestionar visibilidad en el visor
    if (!autoPlayWhenVisible || !containerRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const mostlyVisible = entry.intersectionRatio >= 0.92;
          isVisibleRef.current = mostlyVisible;

          if (!videoRef.current) return;

          if (mostlyVisible && (autoPlayWhenVisible || autoPlay) && !userPausedRef.current) {
            requestPlay();
          } else if (!mostlyVisible && !videoRef.current.paused) {
            videoRef.current.pause();
            setIsPlaying(false);
          }
        });
      },
      { threshold: [0.5, 0.92, 1] }
    );

    observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, [autoPlayWhenVisible, autoPlay, variant]);

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;

    const videoDuration = Number.isFinite(videoRef.current.duration)
      ? videoRef.current.duration
      : 0;
    setDuration(videoDuration);

    if (initialState?.currentTime != null) {
      videoRef.current.currentTime = initialState.currentTime;
      lastLocalTimeRef.current = initialState.currentTime;
      setCurrentTime(initialState.currentTime);
    }

    if (autoPlay || (autoPlayWhenVisible && isVisibleRef.current)) {
      requestPlay();
    }

    if (onMediaReady) {
      onMediaReady(videoRef.current);
    }
  };

  const handleTogglePlay = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      requestPlay();
    } else {
      requestPause();
    }
    // El estado se persiste de forma coherente a través de los eventos onPlay/onPause
  };

  const handleVolumeChangeInternal = (nextVolume) => {
    const video = videoRef.current;
    if (!video) return;

    const normalizedVolume = Math.min(1, Math.max(0, nextVolume));
    const shouldMute = normalizedVolume === 0;

    if (normalizedVolume > 0) {
      lastVolumeRef.current = normalizedVolume;
    }

    setVolume(normalizedVolume);
    setIsMuted(shouldMute);
    video.volume = normalizedVolume;
    video.muted = shouldMute;
    persistState({ volume: normalizedVolume, isMuted: shouldMute });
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
      const restoredVolume = volume === 0 ? 1 : lastVolumeRef.current > 0 ? lastVolumeRef.current : 1;
      setVolume(restoredVolume);
      setIsMuted(false);
      video.volume = restoredVolume;
      video.muted = false;
      persistState({ volume: restoredVolume, isMuted: false });
    } else {
      lastVolumeRef.current = volume > 0 ? volume : lastVolumeRef.current;
      setIsMuted(true);
      video.muted = true;
      persistState({ isMuted: true });
    }

    openVolumePopover();
  };

  const handlePlay = () => {
    setIsPlaying(true);
    userPausedRef.current = false;
    if (activePoster) {
      setActivePoster(undefined);
    }
    // Persistimos el estado confiando en el estado real del <video>
    persistState({ hasPlayed: true });
  };

  const handlePause = () => {
    if (videoRef.current?.ended) return;
    setIsPlaying(false);
    userPausedRef.current = true;
    // El snapshot reflejará el estado actual (pausado) del vídeo
    persistState();
  };

  const handleEnded = () => {
    setIsPlaying(false);
    userPausedRef.current = false;
    // Marcamos que el vídeo se ha reproducido completamente
    persistState({ hasPlayed: true });
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      lastLocalTimeRef.current = videoRef.current.currentTime;
      setCurrentTime(videoRef.current.currentTime);
      if (!Number.isFinite(duration) || duration === 0) {
        const videoDuration = Number.isFinite(videoRef.current.duration)
          ? videoRef.current.duration
          : 0;
        if (videoDuration) {
          setDuration(videoDuration);
        }
      }
    }
    persistState();
  };

  const handleSeek = (event) => {
    const { value } = event.target;
    const nextTime = Number(value);
    if (!videoRef.current || !Number.isFinite(nextTime)) return;

    videoRef.current.currentTime = nextTime;
    lastLocalTimeRef.current = nextTime;
    setCurrentTime(nextTime);
    persistState({ currentTime: nextTime });
  };

  const handleExpand = (event) => {
    if (!onExpand) return;
    const currentTime = videoRef.current?.currentTime ?? initialState?.currentTime ?? 0;
    const state = {
      currentTime,
      isPlaying: true,
      volume,
      isMuted,
      hasPlayed: currentTime > 0 || isPlaying,
    };

    if (videoRef.current) {
      videoRef.current.pause();
    }

    setIsPlaying(false);
    userPausedRef.current = false;
    onStateChange?.(state);
    onExpand?.(event, state);
  };

  const wrapperClassName = [
    styles.videoWrapper,
    variant === "viewer" ? styles.viewerVariant : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const videoClassNames = [
    styles.videoElement,
    variant === "viewer" ? styles.viewerVideo : null,
    videoClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const controlBarClassNames = [
    styles.controlBar,
    variant === "viewer" ? styles.viewerControls : null,
    controlsClassName,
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
  const isCollapseButton = variant === "viewer";
  const expandLabel = isCollapseButton ? "Cerrar visor" : "Ampliar video";
  const expandIcon = isCollapseButton
    ? "fa-down-left-and-up-right-to-center"
    : "fa-up-right-and-down-left-from-center";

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

  return (
    <div
      className={wrapperClassName}
      ref={containerRef}
      onMouseMove={handleMouseActivity}
      onMouseEnter={handleMouseActivity}
      onClick={handleMouseActivity}
      onTouchStart={handleMouseActivity}
    >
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
      />
      <div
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
                videoRef.current.currentTime = 0;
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
                background: `linear-gradient(90deg, #2563eb 0%, #2563eb ${progress}%, #cbd5e1 ${progress}%, #cbd5e1 100%)`,
              }}
              aria-label="Barra de progreso del video"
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
                  background: `linear-gradient(90deg, #2563eb 0%, #2563eb ${volumeProgress}%, #cbd5e1 ${volumeProgress}%, #cbd5e1 100%)`,
                }}
                aria-label="Control de volumen"
              />
              <span className={styles.volumeValue}>{Math.round(displayedVolume * 100)}%</span>
            </div>
          </div>
          <button
            type="button"
            className={styles.controlButton}
            aria-label="Configuración del video (no disponible)"
            title="Configuración"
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
    </div>
  );
}
