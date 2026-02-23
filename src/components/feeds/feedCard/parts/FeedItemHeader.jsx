import partStyles from "./FeedItemHeader.module.css";
export default function FeedItemHeader({
  classes,
  onOpenProfile,
  profile,
  profileAriaLabel,
  renderAvatar,
  displayName,
  handle,
  forumRole,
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
    forumRoleBadge,
    handle: handleClass,
    time,
  } = classes;

  const handleProfileOpen = (event) => {
    event?.stopPropagation();
    onOpenProfile?.(event, profile);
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
              {forumRole ? <span className={forumRoleBadge}>{forumRole}</span> : null}
              {handle ? <span className={handleClass}>{handle}</span> : null}
            </button>
          ) : (
            <>
              <span className={`${displayNameClass} ${partStyles.displayName}`.trim()}>{displayName}</span>
              {forumRole ? <span className={forumRoleBadge}>{forumRole}</span> : null}
              {handle ? <span className={handleClass}>{handle}</span> : null}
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
