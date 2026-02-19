import FeedItemCommentActionButton from "../feedItem/comments/FeedItemCommentActionButton";

export default function CommentReactionButtons({
  likes = 0,
  dislikes = 0,
  onLike,
  onDislike,
  isLiked = false,
  isDisliked = false,
}) {
  return (
    <>
      <FeedItemCommentActionButton
        label="Me gusta"
        title="Me gusta"
        icon="fa-regular fa-thumbs-up"
        activeIcon="fa-solid fa-thumbs-up"
        count={likes}
        isActive={isLiked}
        onClick={onLike}
      />
      <FeedItemCommentActionButton
        label="No me gusta"
        title="No me gusta"
        icon="fa-regular fa-thumbs-down"
        activeIcon="fa-solid fa-thumbs-down"
        count={dislikes}
        isActive={isDisliked}
        onClick={onDislike}
      />
    </>
  );
}
