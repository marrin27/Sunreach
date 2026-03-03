import { ForumList } from "../ForumList";
import styles from "./ForosMyForumsTab.module.css";

export default function ForosMyForumsTab({ forums, getCurrentRoleLabel, handleOpenForumDetail, handleOpenProfile }) {
  return (
    <div className={styles.myForumsTab}>
      <ForumList
        forums={forums}
        showRoleChip
        getCurrentRoleLabel={getCurrentRoleLabel}
        handleOpenForumDetail={handleOpenForumDetail}
        handleOpenProfile={handleOpenProfile}
      />
    </div>
  );
}
