import { useMemo } from "react";
import { getLinkPreviewData } from "../../../shared/linkPreviews/linkPreviewData";
import styles from "../../../shared/linkPreviews/LinkPreviewCard.module.css";

/**
 * Renders normalized link preview cards for a post item.
 *
 * Link metadata and presentation are fully owned here — cards, detail panels,
 * and compact rows share the exact same markup and styles for a URL instead
 * of each consumer building its own `classes` mapping that could drift out of
 * sync with the source styles.
 *
 * @param {Object} props
 * @param {Array<string|Object>} [props.links=[]] Raw links from post attachments.
 * @param {Function} [props.onLinkClick] Optional click handler used to stop row navigation.
 * @param {number} [props.maxItems=1] Maximum number of preview cards to render.
 * @returns {JSX.Element|null}
 */
export default function PostItemLinkPreviews({
  links = [],
  onLinkClick,
  maxItems = 1,
}) {
  const previews = useMemo(
    () => links.map((link) => getLinkPreviewData(link)).filter(Boolean),
    [links]
  );

  if (!previews.length) return null;

  return (
    <div className={styles.list}>
      {previews.slice(0, maxItems).map((link) => (
        <a
          key={link.url}
          href={link.url}
          className={styles.card}
          target="_blank"
          rel="noreferrer"
          onClick={onLinkClick}
        >
          {link.image ? (
            <div className={styles.media}>
              <img src={link.image} alt={link.imageAlt || link.title} loading="lazy" />
            </div>
          ) : null}
          <div className={styles.content}>
            <span className={styles.domain}>{link.siteName}</span>
            <span className={styles.title}>{link.title}</span>
          </div>
        </a>
      ))}
    </div>
  );
}