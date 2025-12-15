import CommentActionButton from "./CommentActionButton";
import { formatNumber } from "../../shared/utils/date";

export function CommentReactionButtons({ reaction, onLike, onDislike }) {
  if (!reaction) {
    return null;
  }

  return (
    <>
      <CommentActionButton
        isActive={reaction.liked}
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        label={`Me gusta (${formatNumber(reaction.likes ?? 0)})`}
        count={reaction.likes ?? 0}
        onClick={onLike}
      />
      <CommentActionButton
        isActive={reaction.disliked}
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        label={`No me gusta (${formatNumber(reaction.dislikes ?? 0)})`}
        count={reaction.dislikes ?? 0}
        onClick={onDislike}
      />
    </>
  );
}

export default CommentReactionButtons;
