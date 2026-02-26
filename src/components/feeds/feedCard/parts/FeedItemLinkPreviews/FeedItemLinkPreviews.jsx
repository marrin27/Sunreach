import { useMemo } from "react";
import { getLinkPreviewData } from "../../../../../shared/utils/links";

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
