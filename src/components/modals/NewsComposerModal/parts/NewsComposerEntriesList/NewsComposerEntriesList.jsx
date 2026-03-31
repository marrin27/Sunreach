import { LIMITS } from "../../../../../shared/constants/constants";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./NewsComposerEntriesList.module.css";
import NewsComposerEntryEditor from "../NewsComposerEntryEditor/NewsComposerEntryEditor";
import NewsComposerLinkList from "../NewsComposerLinkList/NewsComposerLinkList";
import NewsComposerMediaGrid from "../NewsComposerMediaGrid/NewsComposerMediaGrid";

export default function NewsComposerEntriesList({ state, derived, actions, refs }) {
  const { t } = useI18n();
  const { composerDraft } = state;
  const { composerEntries, hasPages } = derived;
  const { handleSelectComposerPage, handleRemoveActiveComposerPage } = actions;

  return composerEntries.map(({ entry, pageIndex }) => {
    const isActive = composerDraft.activePageIndex === pageIndex;
    const limitedMediaItems = entry.mediaItems.slice(0, LIMITS.newsMediaMaxItems);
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
