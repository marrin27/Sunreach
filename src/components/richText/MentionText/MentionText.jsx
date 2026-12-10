import { usePostProfileAction } from "@/components/posts/context/PostProfileContext";
import HighlightedText from "@/components/uiUtils/HighlightedText";
import { useOptionalI18n } from "@/i18n/I18nContext";
import { splitMentions } from "./mentions";
import styles from "./MentionText.module.css";

/**
 * Renders text with every `@handle` mention (the `@` and the handle) in the
 * shared mention color. Clicking a mention opens that user's profile.
 * Plain segments keep the search-term highlighting of `HighlightedText`.
 *
 * @param {Object} props
 * @param {string} props.text Text to render.
 * @param {Function} [props.onOpenProfile] Profile navigation callback.
 * @returns {import("react").ReactElement} Text with mention elements.
 */
export default function MentionText({ text, onOpenProfile }) {
  const contextOpenProfile = usePostProfileAction();
  const openProfile = onOpenProfile ?? contextOpenProfile;
  const { t } = useOptionalI18n();

  return (
    <>
      {splitMentions(text).map((segment, index) => {
        if (segment.type !== "mention") return <HighlightedText key={index} text={segment.value} />;
        if (typeof openProfile !== "function") {
          return (
            <span key={index} className={styles.mention}>
              {segment.value}
            </span>
          );
        }

        return (
          <button
            key={index}
            type="button"
            className={`${styles.mention} ${styles.mentionButton}`}
            onClick={(event) => {
              event.stopPropagation();
              openProfile({ handle: segment.value });
            }}
            onKeyDown={(event) => event.stopPropagation()}
            aria-label={t("aside.openProfileAria", { name: segment.value }, `Open ${segment.value} profile`)}
          >
            {segment.value}
          </button>
        );
      })}
    </>
  );
}
