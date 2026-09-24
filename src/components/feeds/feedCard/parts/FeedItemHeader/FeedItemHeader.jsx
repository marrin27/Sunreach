import partStyles from "./FeedItemHeader.module.css";
import { formatDisplayHandle } from "@/utils/text";

/**
 * Renders the shared author/header block for post cards.
 *
 * Header classes come from the adapter config so news and opinion cards can
 * share structure while keeping their CSS contracts separate.
 *
 * @param {object} props
 * @param {object} props.classes Adapter CSS class contract.
 * @param {Function} props.onOpenProfile Profile open callback.
 * @param {object} props.profile Profile/entity passed to the open callback.
 * @param {string} props.profileAriaLabel Accessible profile button label.
 * @param {Function} props.renderAvatar Avatar renderer supplied by the adapter.
 * @param {string} props.displayName Display name text.
 * @param {string} props.handle Handle text.
 * @param {string} props.timeLabel Relative time label.
 * @param {boolean} [props.showTime=true] Whether to render time metadata.
 * @param {Function} props.renderPrimaryExtra Optional primary-row renderer.
 * @param {Function} props.renderSecondary Optional secondary-row renderer.
 * @param {boolean} [props.clickableAuthor=false] Whether author text opens the
 * profile.
 * @returns {import("react").ReactElement} Post-card header.
 */
export default function FeedItemHeader({
  classes,
  onOpenProfile,
  profile,
  profileAriaLabel,
  renderAvatar,
  displayName,
  handle,
  timeLabel,
  showTime = true,
  renderPrimaryExtra,
  renderSecondary,
  clickableAuthor = false,
}) {
  const {
    container,
    avatarButton,
    metaWrapper,
    primaryRow,
    secondaryRow,
    authorButton,
    displayName: displayNameClass,
    handle: handleClass,
    time,
  } = classes;

  const handleProfileOpen = (event) => {
    event?.stopPropagation();
    onOpenProfile?.(profile);
  };

  const displayHandle = formatDisplayHandle(handle);

  return (
    <div className={container}>
      <button
        type="button"
        className={avatarButton}
        onClick={handleProfileOpen}
        aria-label={profileAriaLabel}
      >
        {renderAvatar?.()}
      </button>

      <div className={`${metaWrapper} ${partStyles.metaWrapper}`.trim()}>
        <div className={primaryRow}>
          {clickableAuthor ? (
            <button
              type="button"
              className={`${authorButton} ${partStyles.authorButton}`.trim()}
              onClick={handleProfileOpen}
              aria-label={profileAriaLabel}
            >
              <span className={`${displayNameClass} ${partStyles.displayName}`.trim()}>{displayName}</span>
              {displayHandle ? <span className={`${handleClass} ${partStyles.handle}`.trim()}>{displayHandle}</span> : null}
            </button>
          ) : (
            <>
              <span className={`${displayNameClass} ${partStyles.displayName}`.trim()}>{displayName}</span>
              {displayHandle ? <span className={`${handleClass} ${partStyles.handle}`.trim()}>{displayHandle}</span> : null}
            </>
          )}
          {showTime && timeLabel ? <span className={time}>· {timeLabel}</span> : null}
          {renderPrimaryExtra?.()}
        </div>
        {renderSecondary ? <div className={`${secondaryRow} ${partStyles.secondaryRow}`.trim()}>{renderSecondary()}</div> : null}
      </div>
    </div>
  );
}
