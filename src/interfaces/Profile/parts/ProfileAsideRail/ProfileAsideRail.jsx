import styles from "./ProfileAsideRail.module.css";

export default function ProfileAsideRail({ children }) {
  return <aside className={styles.profileAsideRail}>{children}</aside>;
}
