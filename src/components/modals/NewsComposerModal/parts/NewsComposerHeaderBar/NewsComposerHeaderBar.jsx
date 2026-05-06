import styles from "./NewsComposerHeaderBar.module.css";
import sharedStyles from "../../styles/NewsComposerShared.module.css";
import { useI18n } from "../../../../../contexts/I18nContext";

/**
 * Renders composer-level mode and audience controls.
 *
 * Mode and forum audience can be locked by the controller when editing an
 * existing entity or when the composer is opened from a forum-specific context.
 *
 * @param {object} props
 * @param {object} props.state Composer state from the controller.
 * @param {object} props.derived Derived composer flags and labels.
 * @param {object} props.actions Composer action handlers.
 * @param {object} props.refs Dropdown trigger/list refs.
 * @param {object} props.data Static composer data.
 * @returns {import("react").ReactElement} Header controls row.
 */
export default function NewsComposerHeaderBar({ state, derived, actions, refs, data }) {
  const { t } = useI18n();
  const { composerMode, isForumListOpen, forumListStyle, selectedForumIds } = state;
  const { hasAvailableForums, forumSelectionLabel, isComposerModeLocked, isForumAudienceLocked } =
    derived;
  const { setComposerMode, setIsForumListOpen, handleSelectForumTarget } = actions;
  const { forumButtonRef, forumListRef } = refs;
  const { availableForums } = data;

  return (
    <div className={styles.composerModesRow}>
      <div className={styles.composerModes}>
        <button
          type="button"
          className={`${styles.composerModeButton} ${
            composerMode === "noticia" ? styles.composerModeButtonActive : ""
          }`.trim()}
          onClick={() => setComposerMode("noticia")}
          disabled={isComposerModeLocked}
          aria-disabled={isComposerModeLocked}
          aria-pressed={composerMode === "noticia"}
        >
          <i className="fa-regular fa-newspaper" aria-hidden="true"></i>
          <span>{t("tabs.news", {}, "Noticia")}</span>
        </button>
        <button
          type="button"
          className={`${styles.composerModeButton} ${
            composerMode === "opinion" ? styles.composerModeButtonActive : ""
          }`.trim()}
          onClick={() => setComposerMode("opinion")}
          disabled={isComposerModeLocked}
          aria-disabled={isComposerModeLocked}
          aria-pressed={composerMode === "opinion"}
        >
          <i className="fa-regular fa-comment-dots" aria-hidden="true"></i>
          <span>{t("tabs.opinions", {}, "Opinión")}</span>
        </button>
      </div>
      {hasAvailableForums ? (
        <div className={styles.composerForumSelect}>
          <button
            ref={forumButtonRef}
            type="button"
            className={`${sharedStyles.composerOpinionTypeButton} ${sharedStyles.composerOpinionTypeButtonActive}`.trim()}
            onClick={() => setIsForumListOpen((v) => !v)}
            disabled={isForumAudienceLocked}
            aria-disabled={isForumAudienceLocked}
            aria-haspopup="listbox"
            aria-expanded={isForumListOpen}
          >
            <span className={styles.composerForumButtonValue}>{forumSelectionLabel}</span>
            <i className="fa-solid fa-chevron-down" aria-hidden="true"></i>
          </button>
          {isForumListOpen ? (
            <div
              role="listbox"
              ref={forumListRef}
              className={`${sharedStyles.composerOpinionTypeList} ${styles.composerForumList}`.trim()}
              aria-label={t("composer.audience", {}, "A quién va dirigido")}
              style={forumListStyle ?? undefined}
            >
              {!isForumAudienceLocked ? (
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedForumIds.length === 0}
                  className={`${sharedStyles.composerOpinionTypeButton} ${styles.composerForumOption} ${
                    selectedForumIds.length === 0 ? sharedStyles.composerOpinionTypeButtonActive : ""
                  }`.trim()}
                  onClick={() => handleSelectForumTarget("all")}
                >
                  <span className={styles.composerForumOptionMedia} aria-hidden="true">
                    <i className="fa-solid fa-globe"></i>
                  </span>
                  <span className={styles.composerForumOptionText}>{t("composer.allAudiences", {}, "Todas")}</span>
                </button>
              ) : null}
              {availableForums.map((forum) => (
                <button
                  key={forum.id}
                  type="button"
                  role="option"
                  aria-selected={selectedForumIds[0] === forum.id}
                  className={`${sharedStyles.composerOpinionTypeButton} ${styles.composerForumOption} ${
                    selectedForumIds[0] === forum.id ? sharedStyles.composerOpinionTypeButtonActive : ""
                  }`.trim()}
                  onClick={() => handleSelectForumTarget(forum.id)}
                >
                  {forum.bannerUrl ? (
                    <img
                      src={forum.bannerUrl}
                      alt={forum.bannerAlt ?? forum.title}
                      className={styles.composerForumOptionMedia}
                      loading="lazy"
                    />
                  ) : (
                    <span className={styles.composerForumOptionMedia} aria-hidden="true">
                      <i className="fa-solid fa-users"></i>
                    </span>
                  )}
                  <span className={styles.composerForumOptionText}>{forum.title}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
