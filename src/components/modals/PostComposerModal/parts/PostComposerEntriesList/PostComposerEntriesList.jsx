import { POST_COMPOSER_LIMITS } from "../../config/postComposerConfig";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./PostComposerEntriesList.module.css";
import PostComposerEntryEditor from "../PostComposerEntryEditor/PostComposerEntryEditor";
import PostComposerLinkList from "../PostComposerLinkList/PostComposerLinkList";
import PostComposerMediaGrid from "../PostComposerMediaGrid/PostComposerMediaGrid";

/**
 * Renders the root composer entry and any additional page entries.
 *
 * Only the active entry is editable. Inactive entries render as keyboard
 * selectable previews so multi-page drafts can be reviewed without duplicating
 * the editor controls for every page.
 *
 * @param {object} props
 * @param {object} props.state Composer state from the controller.
 * @param {object} props.derived Derived composer values.
 * @param {object} props.actions Composer action handlers.
 * @param {object} props.refs Composer refs used by the active editor.
 * @returns {Array<import("react").ReactElement>} Ordered composer entries.
 */
export default function PostComposerEntriesList({ state, derived, actions, refs }) {
  const { t } = useI18n();
  const { composerDraft } = state;
  const { composerEntries, hasPages } = derived;
  const { handleSelectComposerPage, handleRemoveActiveComposerPage } = actions;

  return composerEntries.map(({ entry, pageIndex }) => {
    const isActive = composerDraft.activePageIndex === pageIndex;
    const limitedMediaItems = entry.mediaItems.slice(0, POST_COMPOSER_LIMITS.mediaMaxItems);
    const entryLabel = pageIndex == null ? t("composer.pageLabel", { number: 1 }, "Page {{number}}") : t("composer.pageLabel", { number: pageIndex + 2 }, `Page ${pageIndex + 2}`);
    const entryBadgeClassName =
      pageIndex == null ? styles.composerEntryBadgeMaster : styles.composerEntryBadgePage;
    const entryClassName = `${styles.composerEntry} ${
      !isActive ? styles.composerEntryInactive : ""
    }`.trim();
    const handleEntryClick = () => {
      if (!isActive) {
        handleSelectComposerPage(pageIndex);
      }
    };

    return (
      <div
        key={pageIndex ?? "master"}
        className={entryClassName}
        onClick={handleEntryClick}
        role={!isActive ? "button" : undefined}
        tabIndex={!isActive ? 0 : undefined}
        onKeyDown={(event) => {
          if (isActive) {
            return;
          }
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handleEntryClick();
          }
        }}
      >
        {hasPages ? (
          <div className={styles.composerEntryHeader}>
            <span className={`${styles.composerEntryBadge} ${entryBadgeClassName}`.trim()}>
              {entryLabel}
            </span>
            {pageIndex != null && isActive ? (
              <button
                type="button"
                className={styles.composerEntryRemovePage}
                onClick={(event) => {
                  event.stopPropagation();
                  handleRemoveActiveComposerPage();
                }}
                aria-label={t("composer.deletePage", {}, "Delete page")}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            ) : null}
          </div>
        ) : null}

        {isActive ? (
          <PostComposerEntryEditor
            state={state}
            derived={derived}
            actions={actions}
            refs={refs}
            entryContext={{ entry, limitedMediaItems }}
          />
        ) : (
          <>
            {entry.topicValue ? (
              <span className={styles.composerTopicStatic}>{entry.topicValue}</span>
            ) : null}
            {entry.contentValue ? <p className={styles.composerEntryText}>{entry.contentValue}</p> : null}
            <PostComposerMediaGrid items={limitedMediaItems} />
            <PostComposerLinkList links={entry.linkItems} />
          </>
        )}
      </div>
    );
  });
}
