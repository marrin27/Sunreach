import { useEffect, useRef, useState } from "react";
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
  showExpandButton = true,
  variant = "inline",
}) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const userPausedRef = useRef(false);
  const isVisibleRef = useRef(false);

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

  const persistState = (customState = {}) => {
    if (!videoRef.current) return;
    const snapshot = {
      currentTime: videoRef.current.currentTime,
      isPlaying: customState.isPlaying ?? !videoRef.current.paused,
      volume: customState.volume ?? volume,
      isMuted: customState.isMuted ?? isMuted,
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
      setVolume(safeVolume);
      setIsMuted(initialMuted ?? safeVolume === 0);
      video.volume = safeVolume;
      video.muted = initialMuted ?? safeVolume === 0;
    }

    if (typeof initialPlaying === "boolean") {
      setIsPlaying(initialPlaying);
      userPausedRef.current = !initialPlaying;
    }
  }, [initialState]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || initialState?.currentTime == null) return;

    const applyTime = () => {
      try {
        video.currentTime = initialState.currentTime;
        setCurrentTime(initialState.currentTime);
      } catch (error) {
        console.warn("No se pudo actualizar el tiempo del video", error);
      }
    };

    if (video.readyState >= 1) {
      applyTime();
    } else {
      video.addEventListener("loadedmetadata", applyTime, { once: true });
    }
  }, [initialState?.currentTime, source]);

  useEffect(() => {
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
  }, [autoPlayWhenVisible, autoPlay]);

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;

    const videoDuration = Number.isFinite(videoRef.current.duration)
      ? videoRef.current.duration
      : 0;
    setDuration(videoDuration);

    if (initialState?.currentTime != null) {
      videoRef.current.currentTime = initialState.currentTime;
      setCurrentTime(initialState.currentTime);
    }

    if (autoPlay || (autoPlayWhenVisible && isVisibleRef.current)) {
      requestPlay();
    }
  };

  const handleTogglePlay = () => {
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      requestPlay();
      persistState({ isPlaying: true });
    } else {
      requestPause();
      persistState({ isPlaying: false });
    }
  };

  const updateVolume = (delta) => {
    const video = videoRef.current;
    if (!video) return;

    const nextVolume = Math.min(1, Math.max(0, volume + delta));
    setVolume(nextVolume);
    const nextMuted = nextVolume === 0;
    setIsMuted(nextMuted);
    video.volume = nextVolume;
    video.muted = nextMuted;
    persistState({ volume: nextVolume, isMuted: nextMuted });
  };

  const handleVolumeUp = () => updateVolume(0.08);
  const handleVolumeDown = () => updateVolume(-0.08);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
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
    setCurrentTime(nextTime);
    persistState({ currentTime: nextTime });
  };

  const handleExpand = (event) => {
    const currentTime = videoRef.current?.currentTime ?? initialState?.currentTime ?? 0;
    const state = {
      currentTime,
      isPlaying: true,
      volume,
      isMuted,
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

  return (
    <div className={wrapperClassName} ref={containerRef}>
      <video
        ref={videoRef}
        className={videoClassNames}
        src={source}
        poster={poster}
        playsInline
        muted={isMuted}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        aria-label={alt}
      />
      <div className={styles.videoOverlay} aria-hidden="true"></div>
      <div className={controlBarClassNames}>
        <div className={styles.controlsGroup}>
          <button
            type="button"
            className={styles.controlButton}
            onClick={handleTogglePlay}
            aria-label={isPlaying ? "Pausar video" : "Reproducir video"}
          >
            <i
              className={`fa-solid ${isPlaying ? "fa-pause" : "fa-play"} ${styles.icon}`}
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
                background: `linear-gradient(90deg, #60a5fa 0%, #60a5fa ${progress}%, rgba(255,255,255,0.6) ${progress}%, rgba(255,255,255,0.25) 100%)`,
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
          <button
            type="button"
            className={styles.controlButton}
            onClick={handleVolumeDown}
            aria-label="Bajar volumen"
          >
            <i className={`fa-solid fa-volume-low ${styles.icon}`} aria-hidden="true"></i>
          </button>
          <button
            type="button"
            className={styles.controlButton}
            onClick={handleVolumeUp}
            aria-label="Subir volumen"
          >
            <i className={`fa-solid fa-volume-high ${styles.icon}`} aria-hidden="true"></i>
          </button>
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
              aria-label="Ampliar video"
            >
              <i
                className={`fa-solid fa-up-right-and-down-left-from-center ${styles.icon}`}
                aria-hidden="true"
              ></i>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
