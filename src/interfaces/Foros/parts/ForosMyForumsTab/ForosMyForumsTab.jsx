import { ForumList } from "../ForumList";

export default function ForosMyForumsTab({ forums, getCurrentRoleLabel, handleOpenForumDetail, handleOpenProfile }) {
  return (
    <ForumList
      forums={forums}
      showRoleChip
      getCurrentRoleLabel={getCurrentRoleLabel}
      handleOpenForumDetail={handleOpenForumDetail}
      handleOpenProfile={handleOpenProfile}
    />
  );
}
