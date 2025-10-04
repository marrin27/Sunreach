import PostActions from "./PostActions";
import PostComments from "./PostComments";
import styles from "./Post.module.css";

export default function Post({ post }) {
  return (
    <article className={styles.postCard}>
      <span className={styles.avatar} aria-hidden="true">
        {post.initials}
      </span>
      <div className={styles.postContent}>
        <header className={styles.postHeader}>
          <span className={styles.displayName}>{post.displayName}</span>
          <span className={styles.handle}>{post.handle}</span>
          <span className={styles.time}>· {post.time}</span>
          {post.tone ? (
            <span className={styles.postTone} aria-label={`Categoría ${post.tone}`}>
              {post.tone}
            </span>
          ) : null}
        </header>
        <p className={styles.postText}>{post.text}</p>
        {post.media ? (
          <div className={styles.postMedia}>
            <img src={post.media} alt="Contenido relacionado con la publicación" loading="lazy" />
          </div>
        ) : null}
        <PostActions stats={post.stats} />
        <PostComments comments={post.comments} />
      </div>
    </article>
  );
}
