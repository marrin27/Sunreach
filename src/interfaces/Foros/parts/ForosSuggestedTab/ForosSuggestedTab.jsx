import { ForumList } from "../ForumList";

export default function ForosSuggestedTab({ forums, getCurrentRoleLabel, handleOpenForumDetail, handleOpenProfile }) {
  return (
    <ForumList
      forums={forums}
      getCurrentRoleLabel={getCurrentRoleLabel}
      handleOpenForumDetail={handleOpenForumDetail}
      handleOpenProfile={handleOpenProfile}
    />
  );
}
