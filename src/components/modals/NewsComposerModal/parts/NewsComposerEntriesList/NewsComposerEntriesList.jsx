import { NEWS_COMPOSER_LIMITS } from "../../newsComposerConfig";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./NewsComposerEntriesList.module.css";
import NewsComposerEntryEditor from "../NewsComposerEntryEditor/NewsComposerEntryEditor";
import NewsComposerLinkList from "../NewsComposerLinkList/NewsComposerLinkList";
import NewsComposerMediaGrid from "../NewsComposerMediaGrid/NewsComposerMediaGrid";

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
export default function NewsComposerEntriesList({ state, derived, actions, refs }) {
  const { t } = useI18n();
  const { composerDraft } = state;
  const { composerEntries, hasPages } = derived;
  const { handleSelectComposerPage, handleRemoveActiveComposerPage } = actions;

  return composerEntries.map(({ entry, pageIndex }) => {
    const isActive = composerDraft.activePageIndex === pageIndex;
    const limitedMediaItems = entry.mediaItems.slice(0, NEWS_COMPOSER_LIMITS.mediaMaxItems);
    const entryLabel = pageIndex == null ? t("composer.pageLabel", { number: 1 }, "Página 1") : t("composer.pageLabel", { number: pageIndex + 2 }, `Página ${pageIndex + 2}`);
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
                aria-label={t("composer.deletePage", {}, "Eliminar página")}
              >
                <i className="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>
            ) : null}
          </div>
        ) : null}

        {isActive ? (
          <NewsComposerEntryEditor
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
            <NewsComposerMediaGrid items={limitedMediaItems} />
            <NewsComposerLinkList links={entry.linkItems} />
          </>
        )}
      </div>
    );
  });
}
