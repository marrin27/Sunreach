export default function FeedItemCommentComposer({ className = "", ariaLabel, children }) {
  return (
    <div className={className} aria-label={ariaLabel}>
      {children}
    </div>
  );
}
