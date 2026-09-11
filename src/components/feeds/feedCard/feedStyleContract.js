import styles from "./FeedItemCard.module.css";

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

export const avatarClasses = {
  avatarClassName: styles.avatar,
  avatarImageClassName: styles.avatarImage,
  avatarInitialsClassName: styles.avatarInitials,
};

export const feedStyleContract = {
  headerClasses,
  avatarClasses,
};

export default feedStyleContract;
