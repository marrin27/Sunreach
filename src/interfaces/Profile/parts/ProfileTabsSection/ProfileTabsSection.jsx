import styles from "./ProfileTabsSection.module.css";

export default function ProfileTabsSection({ children }) {
  return <div className={styles.profileTabsSection}>{children}</div>;
}
