import PostItemHeader from "../PostItemHeader/PostItemHeader";

/**
 * Layer 1 of the post-view contract: the shared layout shell.
 *
 * A post is one entity rendered at different densities: a feed row, a detail
 * primary block, or a detail page row. `PostView` is the arrangement those
 * three share — header, body, actions — and nothing more.
 *
 * This component is deliberately hook-free, store-free and entity-agnostic:
 *
 * - it holds no state,
 * - it reads no context and no repository,
 * - it knows nothing about news vs opinion, nor about `pageCount`, media, or
 *   which actions are available.
 *
 * Everything else arrives through slots. A slot the parent does not pass is not
 * rendered at all, which is deliberately different from a boolean such as
 * `showActions={false}`: omitting the slot removes the branch instead of leaving
 * a dead one behind, and the parent's decision stays visible at the call site.
 *
 * `headerExtra` exists because the options menu is placed differently per
 * variant — absolutely positioned over the card, inline at the end of the
 * header row in the detail panel. Deciding where it goes is a layout choice, so
 * the parent owns it and this shell only reserves the slot.
 *
 * Derivation lives in `usePostViewModel`; the class contract lives in
 * `postViewStyles`.
 *
 * @param {object} props
 * @param {object} props.headerClasses Required header class contract.
 * @param {string} [props.headerRowClassName] Class for the header row wrapper.
 * @param {import("react").ReactNode} [props.headerExtra] Slot rendered at the
 * end of the header row, used by the detail panel for the options menu.
 * @param {object} [props.identity={}] Author identity fields.
 * @param {string} [props.timeLabel] Relative time label.
 * @param {boolean} [props.showTime] Whether to render the timestamp.
 * @param {Function} [props.onOpenProfile] Profile click handler.
 * @param {Function} [props.renderAvatar] Avatar renderer.
 * @param {Function} [props.renderSecondary] Secondary meta row renderer.
 * @param {Function} [props.renderPrimaryExtra] Primary row extras renderer.
 * @param {import("react").ReactNode} props.body Body content slot.
 * @param {import("react").ReactNode} [props.actions] Action bar slot.
 * @param {string} [props.className] Extra class name for the shell.
 * @param {string} [props.profileAriaLabel] Overrides the derived profile label.
 * @returns {import("react").ReactElement|null} Shell, or null without a body.
 */
export default function PostView({
  headerClasses,
  headerRowClassName = "",
  headerExtra = null,
  identity = {},
  timeLabel,
  showTime,
  onOpenProfile,
  renderAvatar,
  renderSecondary,
  renderPrimaryExtra,
  body,
  actions,
  className = "",
  profileAriaLabel,
}) {
  if (!body) {
    return null;
  }

  const displayName = identity?.displayName ?? "";
  const handle = identity?.handle ?? "";
  const resolvedProfileAriaLabel =
    profileAriaLabel ?? `Open profile of ${displayName || handle || "the account"}`;

  return (
    <div className={className || undefined}>
      <div className={headerRowClassName || undefined}>
        <PostItemHeader
          classes={headerClasses}
          onOpenProfile={onOpenProfile}
          profile={identity}
          profileAriaLabel={resolvedProfileAriaLabel}
          displayName={displayName}
          handle={handle}
          timeLabel={timeLabel}
          showTime={showTime}
          clickableAuthor
          renderAvatar={renderAvatar}
          renderSecondary={renderSecondary}
          renderPrimaryExtra={renderPrimaryExtra}
        />

        {headerExtra}
      </div>

      {body}

      {actions}
    </div>
  );
}
