import { TabsNav } from "../../../../menus/TabsNav/TabsNav";
import { COMMENT_ORDER_TABS } from "../../utils/postDetailConstants";
import { useI18n } from "@/i18n/I18nContext";
import styles from "./PostDetailConversationHeader.module.css";

/**
 * Renders conversation mode and sorting controls for post detail.
 *
 * The header supports comment-only detail views and contribution-enabled views
 * while keeping tab localization close to the UI that presents the controls.
 *
 * @param {Object} props
 * @returns {JSX.Element}
 */
export default function PostDetailConversationHeader({
  allowContribution,
  isContributionMode,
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
        {allowContribution ? (
          <button
            type="button"
            className={`${styles.commentModeToggle} ${
              isContributionMode ? styles.commentModeToggleActive : ""
            }`.trim()}
            onClick={onConversationModeToggle}
          >
            <i
              className={`fa-solid ${
                isContributionMode ? "fa-pen-nib" : "fa-comments"
              } ${styles.commentModeToggleIcon}`}
              aria-hidden="true"
            ></i>
            <span className={styles.commentModeLabel}>
              {isContributionMode
                ? t("post.contributions", {}, "Aportaciones")
                : t("comments.sectionLabel", {}, "comments")}
            </span>
          </button>
        ) : (
          <span className={styles.commentModeLabel}>{t("comments.sectionLabel", {}, "comments")}</span>
        )}
      </div>
      <div className={styles.commentsHeaderActions}>
        <TabsNav
          tabs={localizedCommentOrderTabs}
          activeTab={commentOrder}
          onTabChange={onCommentOrderChange}
          ariaLabel={t("comments.sortLabel", {}, "Ordenar comments")}
          className={`${styles.commentsTabs} ${styles.commentModeTabs}`.trim()}
        />
      </div>
    </div>
  );
}
