import { useMemo } from "react";
import { getLinkPreviewData } from "../../../linkPreviews/linkPreviewData";

/**
 * Renders normalized link preview cards for a feed item.
 *
 * Link metadata is resolved through the shared preview registry so cards,
 * detail panels, and compact rows display the same title/domain/image for a
 * URL without duplicating preview fixtures.
 *
 * @param {Object} props
 * @param {Array<string|Object>} [props.links=[]] Raw links from feed attachments.
 * @param {Object} props.classes CSS class mapping supplied by the host card.
 * @param {Function} [props.onLinkClick] Optional click handler used to stop row navigation.
 * @param {number} [props.maxItems=1] Maximum number of preview cards to render.
 * @returns {JSX.Element|null}
 */
export default function FeedItemLinkPreviews({
  links = [],
  classes,
  onLinkClick,
  maxItems = 1,
}) {
  const previews = useMemo(
    () => links.map((link) => getLinkPreviewData(link)).filter(Boolean),
    [links]
  );

  if (!previews.length) return null;

  return (
    <div className={classes?.list ?? ""}>
      {previews.slice(0, maxItems).map((link) => (
        <a
          key={link.url}
          href={link.url}
          className={classes?.card ?? ""}
          target="_blank"
          rel="noreferrer"
          onClick={onLinkClick}
        >
          {link.image ? (
            <div className={classes?.media ?? ""}>
              <img src={link.image} alt={link.imageAlt || link.title} loading="lazy" />
            </div>
          ) : null}
          <div className={classes?.content ?? ""}>
            <span className={classes?.domain ?? ""}>{link.siteName}</span>
            <span className={classes?.title ?? ""}>{link.title}</span>
          </div>
        </a>
      ))}
    </div>
  );
}
