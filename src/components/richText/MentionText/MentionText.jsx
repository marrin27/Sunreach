import HighlightedText from "@/components/uiUtils/HighlightedText";
import { splitMentions } from "./mentions";
import styles from "./MentionText.module.css";

/**
 * Renders text with every `@handle` mention (the `@` and the handle) in the
 * shared mention color. Plain segments keep the search-term highlighting of
 * `HighlightedText`.
 *
 * @param {Object} props
 * @param {string} props.text Text to render.
 * @returns {import("react").ReactElement} Text with mention spans.
 */
export default function MentionText({ text }) {
  return (
    <>
      {splitMentions(text).map((segment, index) =>
        segment.type === "mention" ? (
          <span key={index} className={styles.mention}>
            {segment.value}
          </span>
        ) : (
          <HighlightedText key={index} text={segment.value} />
        )
      )}
    </>
  );
}
