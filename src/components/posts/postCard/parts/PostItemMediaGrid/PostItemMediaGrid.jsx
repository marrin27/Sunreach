import { useI18n } from "@/i18n/I18nContext";
import PostVideoPlayer from "../../../media/PostVideoPlayer";

/**
 * Renders the shared compact media grid used by post cards and detail sections.
 *
 * The grid intentionally shows at most four media items, matching the compact
 * layout contract while leaving the full collection to the media viewer.
 *
 * @param {object} props
 * @param {Array<object>} [props.mediaItems=[]] Normalized media items.
 * @param {Function} props.onMediaSelect Media click handler.
 * @param {object} props.classes CSS module class contract supplied by the caller.
 * @param {object} [props.mediaPlaybackState] Persisted playback state by media id.
 * @param {Function} [props.onMediaPlaybackStateChange] Playback state update callback.
 * @param {"full"|"label"} [props.controlsVariant="full"] Video controls mode.
 * @param {string} [props.imageAriaLabel] Accessible label for image buttons.
 * @param {Function} [props.getItemKey] Optional stable key resolver.
 * @returns {import("react").ReactElement|null} Media grid or null when empty.
 */
export default function PostItemMediaGrid({
  mediaItems = [],
  onMediaSelect,
  classes = {},
  mediaPlaybackState,
  onMediaPlaybackStateChange,
  controlsVariant = "full",
  imageAriaLabel,
  getItemKey,
}) {
  const { t } = useI18n();
  const sourceMediaItems = Array.isArray(mediaItems) ? mediaItems : [];
  const finalImageAriaLabel = imageAriaLabel ?? t("media.openImageLabel", {}, "Open enlarged image");
  const visibleItems = sourceMediaItems.slice(0, 4);

  if (!visibleItems.length) return null;

  const isSingle = visibleItems.length === 1;
  const singleItem = visibleItems[0];
  const mediaGridClassName =
    visibleItems.length > 1 && classes?.mediaGridCountClass
      ? classes.mediaGridCountClass(Math.min(visibleItems.length, 4))
      : "";

  const renderVideo = (item, index) => {
    const mediaId = item.id ?? item.url;
    const hasPersistedPlayback = Boolean(
      mediaId &&
        mediaPlaybackState &&
        typeof mediaPlaybackState === "object" &&
        mediaId in mediaPlaybackState
    );
    const playbackState = hasPersistedPlayback ? mediaPlaybackState[mediaId] : null;

    return (
      <PostVideoPlayer
        source={item.url}
        poster={item.poster}
        alt={item.alt ?? "Post video"}
        objectFit={item.objectFit}
        variant="inline"
        controlsVariant={controlsVariant}
        onExpand={(event) => onMediaSelect?.(event, index)}
        initialTime={hasPersistedPlayback ? playbackState?.time ?? 0 : 0}
        shouldPlay={hasPersistedPlayback ? playbackState?.isPlaying : undefined}
        onTimeSync={
          mediaId
            ? (time) => onMediaPlaybackStateChange?.(mediaId, { time })
            : undefined
        }
        onPlayStateChange={
          mediaId
            ? (isPlaying) => onMediaPlaybackStateChange?.(mediaId, { isPlaying })
            : undefined
        }
      />
    );
  };

  return (
    <div
      className={`${classes?.container ?? ""} ${
        visibleItems.length > 1 ? classes?.containerGrid ?? "" : ""
      }`.trim()}
      style={
        isSingle && singleItem.aspectRatio
          ? { "--media-aspect-ratio": singleItem.aspectRatio }
          : undefined
      }
    >
      {isSingle ? (
        singleItem.type === "video" ? (
          <div className={classes?.singleMedia ?? ""}>{renderVideo(singleItem, 0)}</div>
        ) : (
          <button
            type="button"
            className={classes?.singleMediaButton ?? ""}
            onClick={(event) => onMediaSelect?.(event, 0)}
            aria-label={finalImageAriaLabel}
          >
            <img
              src={singleItem.url}
              alt={singleItem.alt ?? ""}
              style={singleItem.objectFit ? { objectFit: singleItem.objectFit } : undefined}
              loading="lazy"
            />
          </button>
        )
      ) : (
        <div className={`${classes?.mediaGrid ?? ""} ${mediaGridClassName}`.trim()}>
          {visibleItems.map((item, index) => (
            <div
              key={getItemKey?.(item, index) ?? item.id ?? item.url ?? `media-item-${index}`}
              className={classes?.mediaGridItem ?? ""}
            >
              {item.type === "video" ? (
                renderVideo(item, index)
              ) : (
                <button
                  type="button"
                  className={classes?.mediaGridButton ?? ""}
                  onClick={(event) => onMediaSelect?.(event, index)}
                  aria-label={finalImageAriaLabel}
                >
                  <img
                    src={item.url}
                    alt={item.alt ?? ""}
                    style={item.objectFit ? { objectFit: item.objectFit } : undefined}
                    loading="lazy"
                  />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
