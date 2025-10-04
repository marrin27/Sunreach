import styles from "./Post.module.css";

const ACTION_ITEMS = [
  { icon: "fa-solid fa-comment-dots", label: "Responder", key: "replies" }, // antes: fa-regular
  { icon: "fa-solid fa-retweet", label: "Repostear", key: "retweets" },
  { icon: "fa-solid fa-heart", label: "Me gusta", key: "likes" }, // antes: fa-regular
  { icon: "fa-solid fa-thumbs-down", label: "No me gusta", key: "dislikes" },
  { icon: "fa-solid fa-arrow-up-from-bracket", label: "Compartir", key: "shares" },
];

export default function PostActions({ stats }) {
  return (
    <ul className={styles.postActions}>
      {ACTION_ITEMS.map(({ icon, label, key }) => (
        <li key={key}>
          <button
            type="button"
            className={styles.postActionButton}
            aria-label={`${label} (${stats[key] ?? 0})`}
            title={label}
          >
            <i className={icon} aria-hidden="true"></i>
            <span>{stats[key] ?? 0}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
