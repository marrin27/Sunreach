import styles from "./ProfileFeedSection.module.css";

export default function ProfileFeedSection({ children }) {
  return <section className={styles.profileFeedSection}>{children}</section>;
}
