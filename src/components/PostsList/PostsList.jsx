import styles from "./PostsList.module.css";

const DEFAULT_ELEMENT = "div";

function PostsList({ as: Element = DEFAULT_ELEMENT, className = "", children, ...props }) {
  return (
    <Element
      className={`${styles.postsList} ${className}`.trim()}
      {...props}
    >
      {children}
    </Element>
  );
}

export default PostsList;
