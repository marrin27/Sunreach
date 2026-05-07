import { TabsNav } from "../../../../menus/TabsNav/TabsNav";
import { COMMENT_ORDER_TABS } from "../../utils/feedDetailConstants";
import { useI18n } from "../../../../../contexts/I18nContext";
import styles from "./FeedDetailConversationHeader.module.css";

/**
 * Renders conversation mode and sorting controls for feed detail.
 *
 * The header supports comment-only detail views and discussion-enabled views
 * while keeping tab localization close to the UI that presents the controls.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function FeedDetailConversationHeader({
  allowDiscussion,
  isDiscussionMode,
  commentOrder,
  onConversationModeToggle,
  onCommentOrderChange,
}) {
  const { t } = useI18n();
  const localizedCommentOrderTabs = COMMENT_ORDER_TABS.map((tab) => ({
    ...tab,
    label: t(tab.labelKey, {}, tab.fallbackLabel ?? tab.id),
  }));
  return (
    <div className={styles.commentsHeader}>
      <div className={styles.commentTitleGroup}>
        {allowDiscussion ? (
          <button
            type="button"
            className={`${styles.commentModeToggle} ${
              isDiscussionMode ? styles.commentModeToggleActive : ""
            }`.trim()}
            onClick={onConversationModeToggle}
          >
            <i
              className={`fa-solid ${
                isDiscussionMode ? "fa-pen-nib" : "fa-comments"
              } ${styles.commentModeToggleIcon}`}
              aria-hidden="true"
            ></i>
            <span className={styles.commentModeLabel}>
              {isDiscussionMode
                ? t("feed.contributions", {}, "Aportaciones")
                : t("comments.sectionLabel", {}, "Comentarios")}
            </span>
          </button>
        ) : (
          <span className={styles.commentModeLabel}>{t("comments.sectionLabel", {}, "Comentarios")}</span>
        )}
      </div>
      <div className={styles.commentsHeaderActions}>
        <TabsNav
          tabs={localizedCommentOrderTabs}
          activeTab={commentOrder}
          onTabChange={onCommentOrderChange}
          ariaLabel={t("comments.sortLabel", {}, "Ordenar comentarios")}
          className={`${styles.commentsTabs} ${styles.commentModeTabs}`.trim()}
        />
      </div>
    </div>
  );
}
