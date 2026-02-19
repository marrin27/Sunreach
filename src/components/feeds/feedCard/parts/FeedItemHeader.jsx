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
  const handleProfileOpen = (event) => {
    event?.stopPropagation();
    onOpenProfile?.(event, profile);
  };

  return (
    <div className={classes?.container ?? ""}>
      <button
        type="button"
        className={classes?.avatarButton ?? ""}
        onClick={handleProfileOpen}
        aria-label={profileAriaLabel}
      >
        {renderAvatar?.()}
      </button>

      <div className={classes?.metaWrapper ?? ""}>
        <div className={classes?.primaryRow ?? ""}>
          {clickableAuthor ? (
            <button
              type="button"
              className={classes?.authorButton ?? ""}
              onClick={handleProfileOpen}
              aria-label={profileAriaLabel}
            >
              <span className={classes?.displayName ?? ""}>{displayName}</span>
              {forumRole ? <span className={classes?.forumRoleBadge ?? ""}>{forumRole}</span> : null}
              {handle ? <span className={classes?.handle ?? ""}>{handle}</span> : null}
            </button>
          ) : (
            <>
              <span className={classes?.displayName ?? ""}>{displayName}</span>
              {forumRole ? <span className={classes?.forumRoleBadge ?? ""}>{forumRole}</span> : null}
              {handle ? <span className={classes?.handle ?? ""}>{handle}</span> : null}
            </>
          )}
          {showTime && timeLabel ? <span className={classes?.time ?? ""}>· {timeLabel}</span> : null}
          {renderPrimaryExtra?.()}
        </div>
        {renderSecondary ? <div className={classes?.secondaryRow ?? ""}>{renderSecondary()}</div> : null}
      </div>
    </div>
  );
}
