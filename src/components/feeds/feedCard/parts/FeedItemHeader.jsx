import partStyles from "./FeedItemHeader.module.css";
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
              {handle ? <span className={`${handleClass} ${partStyles.handle}`.trim()}>{handle}</span> : null}
            </button>
          ) : (
            <>
              <span className={`${displayNameClass} ${partStyles.displayName}`.trim()}>{displayName}</span>
              {handle ? <span className={`${handleClass} ${partStyles.handle}`.trim()}>{handle}</span> : null}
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
