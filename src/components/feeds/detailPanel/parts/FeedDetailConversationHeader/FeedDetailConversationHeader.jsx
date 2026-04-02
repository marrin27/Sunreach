import { TabsNav } from "../../../../menus/TabsNav/TabsNav";
import { COMMENT_ORDER_TABS } from "../../utils/feedDetailConstants";
import { useI18n } from "../../../../../shared/contexts/I18nContext";
import styles from "./FeedDetailConversationHeader.module.css";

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
