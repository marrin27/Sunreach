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

    if (initialState && Number.isFinite(initialState.volume)) {
      const safeVolume = Math.min(1, Math.max(0, initialState.volume));
      setVolume(safeVolume);
      setIsMuted(initialState.isMuted ?? safeVolume === 0);
      video.volume = safeVolume;
      video.muted = initialState.isMuted ?? safeVolume === 0;
    }

    if (typeof initialState.isPlaying === "boolean") {
      setIsPlaying(initialState.isPlaying);
      userPausedRef.current = !initialState.isPlaying;
    }
  }, [initialState?.volume, initialState?.isPlaying, initialState?.isMuted]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || initialState?.currentTime == null) return;

    const applyTime = () => {
      try {
        video.currentTime = initialState.currentTime;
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
    if (initialState?.currentTime != null && videoRef.current) {
      videoRef.current.currentTime = initialState.currentTime;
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
    persistState();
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
        </div>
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
  );
}
