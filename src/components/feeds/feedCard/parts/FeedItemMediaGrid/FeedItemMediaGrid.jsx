import { useI18n } from "../../../../../contexts/I18nContext";

/**
 * Renders the compact media grid used by feed cards.
 *
 * The grid intentionally shows at most four media items, matching the card
 * layout contract while leaving the full collection to the media viewer/detail
 * route.
 *
 * @param {object} props
 * @param {Array<object>} [props.mediaItems=[]] Normalized media items.
 * @param {Function} props.onMediaSelect Media click handler.
 * @param {object} props.classes CSS module class contract supplied by the card
 * adapter.
 * @param {Function} props.renderVideo Video renderer supplied by the card body.
 * @param {string} [props.imageAriaLabel] Accessible label for image buttons.
 * @param {Function} [props.getItemKey] Optional stable key resolver.
 * @returns {import("react").ReactElement|null} Media grid or null when empty.
 */
export default function FeedItemMediaGrid({
  mediaItems = [],
  onMediaSelect,
  classes,
  renderVideo,
  imageAriaLabel,
  getItemKey,
}) {
  const { t } = useI18n();
  const finalImageAriaLabel = imageAriaLabel ?? t("media.openImageLabel", {}, "Abrir imagen ampliada");
  
  const visibleItems = mediaItems.slice(0, 4);

  if (!visibleItems.length) return null;

  const isSingle = visibleItems.length === 1;
  const singleItem = visibleItems[0];
  const mediaGridClassName =
    visibleItems.length > 1 && classes?.mediaGridCountClass
      ? classes.mediaGridCountClass(Math.min(visibleItems.length, 4))
      : "";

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
          <div className={classes?.singleMedia ?? ""}>
            {renderVideo?.(singleItem, 0)}
          </div>
        ) : (
          <button
            type="button"
            className={classes?.singleMedia ?? ""}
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
              key={
                getItemKey?.(item, index) ?? item.id ?? item.url ?? `media-item-${index}`
              }
              className={classes?.mediaGridItem ?? ""}
            >
              {item.type === "video" ? (
                renderVideo?.(item, index)
              ) : (
                <button
                  type="button"
                  className={classes?.mediaGridButton ?? ""}
                  onClick={(event) => onMediaSelect?.(event, index)}
                  aria-label={finalImageAriaLabel}
                >
                  <img
                    src={item.url}
                    alt={item.alt || "Imagen"}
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
