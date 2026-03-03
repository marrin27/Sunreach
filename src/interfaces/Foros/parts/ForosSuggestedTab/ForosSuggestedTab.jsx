import { ForumList } from "../ForumList";
import styles from "./ForosSuggestedTab.module.css";

export default function ForosSuggestedTab({ forums, getCurrentRoleLabel, handleOpenForumDetail, handleOpenProfile }) {
  return (
    <div className={styles.suggestedTab}>
      <ForumList
        forums={forums}
        getCurrentRoleLabel={getCurrentRoleLabel}
        handleOpenForumDetail={handleOpenForumDetail}
        handleOpenProfile={handleOpenProfile}
      />
    </div>
  );
}
