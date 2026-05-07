import { useEffect, useMemo, useRef, useState } from "react";
import FeedVideoPlayer from "./FeedVideoPlayer";
import styles from "./FeedMediaViewer.module.css";
import {
  NewsProfileProvider,
  useNewsProfileAction,
} from "@/components/feeds/profileActions/NewsProfileContext";
import { OpinionProfileProvider } from "@/components/feeds/profileActions/OpinionProfileContext";
import { useI18n } from "../../../contexts/I18nContext";

/**
 * Wraps an index into the valid media range.
 *
 * @param {number} index Requested media index.
 * @param {number} total Number of available media items.
 * @returns {number} Safe media index.
 */
function normalizeIndex(index, total) {
  if (!total) return 0;
  const normalized = index % total;
  return normalized < 0 ? normalized + total : normalized;
}

/**
 * Displays a full-screen media viewer with optional detail/comments side panel.
 *
 * The viewer supports card-local media collections, route-selected media,
 * keyboard navigation, video playback sync, and profile providers for the
 * embedded detail panel.
 *
 * @param {object} props
 * @param {object} props.item Parent feed entity.
 * @param {Array<object>} [props.mediaItems=[]] Ordered media items.
 * @param {number} [props.activeIndex=0] Currently selected media index.
 * @param {number} props.totalMediaCount Total media count shown in the counter.
 * @param {boolean} [props.showComments=false] Controlled comments-panel state.
 * @param {Function} props.onToggleComments Comments-panel toggle callback.
 * @param {Function} props.onClose Close callback.
 * @param {Function} props.onNext Next-media callback.
 * @param {Function} props.onPrevious Previous-media callback.
 * @param {Function} props.onOpenProfile Profile open callback for embedded
 * detail content.
 * @param {object} [props.mediaPlaybackState={}] Playback state by media id.
 * @param {Function} props.onMediaPlaybackStateChange Playback sync callback.
 * @param {Function} props.onSelectMedia Detail-panel media select callback.
 * @param {Function} props.DetailPanelComponent Optional detail/comments panel.
 * @param {object} [props.detailPanelProps={}] Props for the detail panel.
 * @param {object} props.config Optional adapter config with detail component.
 * @param {boolean} [props.allowNavigation=true] Whether next/previous controls
 * are enabled.
 * @returns {import("react").ReactElement} Media viewer dialog.
 */
export function FeedMediaViewer({
  item,
  mediaItems = [],
  activeIndex = 0,
  totalMediaCount,
  showComments = false,
  onToggleComments,
  onClose,
  onNext,
  onPrevious,
  onOpenProfile,
  mediaPlaybackState = {},
  onMediaPlaybackStateChange,
  onSelectMedia,
  DetailPanelComponent,
  detailPanelProps = {},
  config,
  allowNavigation = true,
}) {
  const { t } = useI18n();
  const validMedia = Array.isArray(mediaItems) ? mediaItems : [];
  const totalMedia = validMedia.length;
  const aggregatedTotal =
    Number.isFinite(totalMediaCount) && totalMediaCount > 0
      ? totalMediaCount
      : totalMedia;
  const currentIndex = useMemo(
    () => normalizeIndex(activeIndex, totalMedia),
    [activeIndex, totalMedia]
  );
  const currentItem = totalMedia ? validMedia[currentIndex] : null;
  const overlayRef = useRef(null);
  const contextOpenProfile = useNewsProfileAction();
  const resolvedOpenProfile = onOpenProfile ?? contextOpenProfile;
  const videoElementRef = useRef(null);
  const [activeMediaState, setActiveMediaState] = useState(null);
  const [uncontrolledShowComments, setUncontrolledShowComments] = useState(Boolean(showComments));

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    overlayRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (currentItem?.type !== "video") {
      videoElementRef.current = null;
    }
  }, [currentItem]);

  useEffect(() => {
    if (!currentItem) {
      setActiveMediaState(null);
      return;
    }

    const derivedOrigin =
      currentItem.origin ??
      (currentItem.pageId != null || currentItem.pageIndex != null ? "page" : "news");

    setActiveMediaState({
      id: currentItem.id ?? currentItem.url ?? null,
      origin: derivedOrigin,
      pageId: currentItem.pageId ?? null,
      pageIndex: Number.isFinite(currentItem.pageIndex) ? currentItem.pageIndex : null,
      localIndex: Number.isFinite(currentItem.localIndex) ? currentItem.localIndex : null,
      mediaIndex: currentIndex,
    });
  }, [currentItem, currentIndex]);

  const getPlaybackState = (mediaId) =>
    (mediaId && mediaPlaybackState?.[mediaId]) || { time: 0, isPlaying: false };

  const currentPlaybackState = currentItem
    ? getPlaybackState(currentItem.id || currentItem.url)
    : { time: 0, isPlaying: false };
  const isAvatarMedia = currentItem?.mediaRole === "avatar";

  const syncPlaybackState = (payload) => {
    if (!currentItem) return;
    const mediaId = currentItem.id || currentItem.url;
    if (!mediaId || typeof onMediaPlaybackStateChange !== "function") return;
    onMediaPlaybackStateChange(mediaId, {
      ...getPlaybackState(mediaId),
      ...payload,
    });
  };

  const isCommentsControlled = typeof onToggleComments === "function";
  const resolvedShowComments = isCommentsControlled
    ? Boolean(showComments)
    : uncontrolledShowComments;

  useEffect(() => {
    if (isCommentsControlled) {
      return;
    }

    setUncontrolledShowComments(Boolean(showComments));
  }, [isCommentsControlled, showComments]);

  const handleToggleComments = () => {
    if (isCommentsControlled) {
      onToggleComments?.();
      return;
    }

    setUncontrolledShowComments((previous) => !previous);
  };

  const mediaCounter =
    allowNavigation && aggregatedTotal > 1 ? (
      <div
        className={[
          styles.mediaCounter,
          styles.mediaCounterVisible,
          resolvedShowComments ? styles.mediaCounterShifted : "",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-live="polite"
      >
        {currentIndex + 1} / {aggregatedTotal}
      </div>
    ) : null;

  const renderMedia = () => {
    if (!currentItem) {
      return (
        <div className={styles.mediaEmpty}>
          <p>{t('media.noGraphicContent', {}, 'No hay contenido gráfico disponible.')}</p>
        </div>
      );
    }

    if (currentItem.type === "video") {
      return (
        <div className={styles.mediaFrame}>
          <div className={styles.mediaContent}>
            <FeedVideoPlayer
              key={currentItem.id || currentItem.url}
              source={currentItem.url}
              poster={currentItem.poster}
              alt={currentItem.alt || "Video de la publicación"}
              objectFit={currentItem.objectFit}
              onExpand={handleClose}
              variant="viewer"
              initialTime={currentPlaybackState.time}
              shouldPlay={currentPlaybackState.isPlaying}
              onTimeSync={(time) => syncPlaybackState({ time })}
              onPlayStateChange={(isPlaying) => syncPlaybackState({ isPlaying })}
              onVideoElement={(videoElement) => {
                videoElementRef.current = videoElement;
              }}
            />
          </div>
        </div>
      );
    }

    return (
      <div
        className={[
          styles.mediaFrame,
          isAvatarMedia ? styles.mediaFrameAvatar : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className={styles.mediaContent}>
          <img
            src={currentItem.url}
            alt={currentItem.alt || "Contenido visual de la publicación"}
            className={styles.mediaImage}
          />
        </div>
      </div>
    );
  };

  const handleOverlayClick = (event) => {
    event.stopPropagation();
  };

  const handleClose = (event) => {
    event.stopPropagation();
    onClose?.();
  };

  const handleOpenProfile = (eventOrProfile, profile) => {
    if (eventOrProfile && typeof eventOrProfile.stopPropagation === "function") {
      eventOrProfile.stopPropagation();
      resolvedOpenProfile?.(profile ?? item);
      return;
    }
    resolvedOpenProfile?.(profile ?? eventOrProfile ?? item);
  };

  const handleSelectMedia = (payload) => {
    if (!payload || typeof onSelectMedia !== "function") return;
    onSelectMedia(payload);
  };

  const handleKeyDown = (event) => {
    event.stopPropagation();

    if (currentItem?.type === "video") {
      if (event.key === " ") {
        event.preventDefault();
        const video = videoElementRef.current;
        if (video) {
          if (video.paused) {
            if (video.ended) video.currentTime = 0;
            video.play();
          } else {
            video.pause();
          }
          syncPlaybackState({
            isPlaying: !video.paused,
            time: video.currentTime,
          });
        }
        return;
      }

      if (event.key?.toLowerCase() === "j") {
        event.preventDefault();
        const video = videoElementRef.current;
        if (video) {
          const nextTime = Math.max(0, video.currentTime - 5);
          video.currentTime = nextTime;
          syncPlaybackState({ time: video.currentTime });
        }
        return;
      }

      if (event.key?.toLowerCase() === "l") {
        event.preventDefault();
        const video = videoElementRef.current;
        if (video) {
          const nextTime = video.currentTime + 5;
          video.currentTime = nextTime;
          syncPlaybackState({ time: video.currentTime });
        }
        return;
      }
    }

    if (event.key === "Escape") onClose?.();
    if (allowNavigation && event.key === "ArrowLeft") onPrevious?.();
    if (allowNavigation && event.key === "ArrowRight") onNext?.();
  };

  const bodyClassName = [
    styles.body,
    resolvedShowComments ? "" : styles.bodySingleColumn,
  ]
    .filter(Boolean)
    .join(" ");

  const DetailPanel = DetailPanelComponent ?? config?.DetailPanelComponent ?? null;
  const resolvedDetailProps = {
    ...detailPanelProps,
  };

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={t('media.mediaViewerLabel', {}, 'Visor multimedia de la publicación')}
      onKeyDown={handleKeyDown}
      onClick={handleOverlayClick}
      tabIndex={-1}
      ref={overlayRef}
    >
      <button
        type="button"
        className={[styles.closeButton, styles.overlayButtonWithBackground].join(" ")}
        onClick={handleClose}
        aria-label={t("aria.closeViewer", {}, "Cerrar visor")}
      >
        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>

      {/* Chevron toggles the comments side panel open or closed. */}
      {
        <button
          type="button"
          className={[
            styles.controlButton,
            resolvedShowComments ? styles.controlButtonWithComments : "",
            styles.overlayButtonWithBackground,
          ]
            .filter(Boolean)
            .join(" ")}
          onClick={handleToggleComments}
          aria-label={resolvedShowComments ? t("aria.hideComments", {}, "Ocultar comentarios") : t("aria.showComments", {}, "Mostrar comentarios")}
          title={resolvedShowComments ? t("aria.hideComments", {}, "Ocultar comentarios") : t("buttons.next", {}, "Siguiente")}
        >
          <i
            className={`fa-solid ${resolvedShowComments ? "fa-chevron-right" : "fa-chevron-left"}`}
            aria-hidden="true"
          />
        </button>
      }


      <div className={styles.overlayControls}>
        {mediaCounter}

        {allowNavigation && totalMedia > 1 && (
          <>
            <button
              type="button"
              className={`${styles.navButton} ${styles.navButtonPrev}`}
              onClick={onPrevious}
              aria-label={t('media.previousContent', {}, 'Contenido anterior')}
            >
              <i className="fa-solid fa-arrow-left" aria-hidden="true"></i>
            </button>
            <button
              type="button"
              className={`${styles.navButton} ${styles.navButtonNext} ${
                resolvedShowComments ? styles.navButtonShifted : ""
              }`}
              onClick={onNext}
              aria-label={t('media.nextContent', {}, 'Contenido siguiente')}
            >
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </>
        )}
      </div>

      <div className={bodyClassName}>
        <div className={styles.mediaColumn}>
          <div className={styles.mediaStage}>{renderMedia()}</div>
        </div>

        {resolvedShowComments && DetailPanel && (
          <aside
            className={styles.commentsColumn}
            aria-label={t("media.detailCommentsAria", {}, "Detalle y comentarios de la publicación")}
          >
            <NewsProfileProvider onOpenProfile={handleOpenProfile}>
              <OpinionProfileProvider onOpenProfile={handleOpenProfile}>
                <DetailPanel
                  {...resolvedDetailProps}
                  className={styles.commentsPanel}
                  hideHeader
                  useMiniNewsHeader
                  variant="compact"
                  onMediaSelect={handleSelectMedia}
                  activeMediaState={activeMediaState}
                  contentComponentProps={{
                    showMedia: false,
                    showActions: true,
                    contentActionsLayout: "horizontal",
                  }}
                  disableInlineMediaViewer
                  disableRouteShell
                />
              </OpinionProfileProvider>
            </NewsProfileProvider>
          </aside>
        )}
      </div>
    </div>
  );
}

export default FeedMediaViewer;
