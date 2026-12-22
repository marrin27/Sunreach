import styles from "./PostPageHeader.module.css";
import secondaryMetaStyles from "./PostSecondaryMeta.module.css";

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const headerClasses = {
  container: styles.headerContainer,
  avatarButton: styles.avatarButton,
  metaWrapper: styles.headerMetaWrapper,
  primaryRow: styles.headerPrimaryRow,
  secondaryRow: styles.headerSecondaryRow,
  authorButton: styles.authorButton,
  displayName: styles.displayName,
  handle: styles.handle,
  time: styles.time,
  forumRoleBadge: styles.forumRoleBadge,
};

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const avatarClasses = {
  avatarClassName: styles.avatar,
  avatarImageClassName: styles.avatarImage,
  avatarInitialsClassName: styles.avatarInitials,
};

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const secondaryMetaClasses = {
  row: secondaryMetaStyles.row,
  statusGroup: secondaryMetaStyles.statusGroup,
  updated: secondaryMetaStyles.updated,
  pages: secondaryMetaStyles.pages,
};

/**
 * Exported shared constant used by frontend consumers.
 * @type {*}
 */
export const postStyleContract = {
  headerClasses,
  avatarClasses,
};

export default postStyleContract;
