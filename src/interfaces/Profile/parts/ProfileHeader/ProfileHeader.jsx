import styles from "./ProfileHeader.module.css";

export default function ProfileHeader({ children }) {
  return <div className={styles.profileHeader}>{children}</div>;
}
