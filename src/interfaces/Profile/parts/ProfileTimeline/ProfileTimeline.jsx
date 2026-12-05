import { TabsNav } from "@/components/menus/TabsNav";
import {
  POST_ITEM_TYPE,
  PostItemList,
} from "@/components/posts";
import { getLinkLabel } from "@/features/lists/model/linkLabels";
import timelineStyles from "./ProfileTimeline.module.css";
import useProfileTimelineController from "./hooks/useProfileTimelineController";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "@/features/lists/model/listFormatting";
import UserHandle from "@/components/uiUtils/UserHandle";
import YouBadge from "@/components/uiUtils/YouBadge";

/**
 * Renders Profile timeline tabs and embedded post/list content.
 *
 * The timeline uses routed post detail through behavior contracts.
 * No embedded detail fallback panels.
 *
 * @param {Object} props - Timeline props.
 * @param {string} props.activeTab - Active profile tab.
 * @param {Function} props.onTabChange - Parent tab change callback.
 * @param {Function} props.onRememberState - Parent state persistence callback.
 * @param {Object} props.profile - Current profile entity.
 * @param {string} [props.profileUserId] - Backend user id used to page the timeline.
 * @param {boolean} props.isOwnProfile - Whether this timeline belongs to the auth user.
 * @param {Function} props.onEditNews - News/opinion edit callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement} Profile timeline content.
 */
export default function ProfileTimeline({
  activeTab,
  onTabChange,
  onRememberState,
  profile,
  profileUserId,
  isOwnProfile: profileIsOwnProfile,
  onEditNews,
  onOpenProfile,
}) {
  const { t } = useI18n();
  const {
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    profileNewsPostBehaviorContract,
    profileOpinionPostBehaviorContract,
    handleTabChange,
    handleToggleSaveList,
    hasMoreTimeline,
    isLoadingTimeline,
    timelineError,
    isLoadingOpinions,
    opinionsError,
    loadMoreTimeline,
  } = useProfileTimelineController({
    profile,
    profileUserId,
    isOwnProfile: profileIsOwnProfile,
    activeTab,
    onTabChange,
    onRememberState,
  });

  const renderListPreview = (list) => {
    const listDisplayName = getListDisplayName(list, t);
    const previewNews = list.news?.[0] ?? null;
    const previewText = previewNews?.text ?? "";
    const previewLineClamp = Math.min(14, Math.max(3, Math.ceil(previewText.length / 70)));
    const canShowMediaPreview = Boolean(
      (previewNews?.media || previewNews?.video || previewNews?.links?.length) &&
        previewText.length < 650
    );
    const newsCountLabel = t("common.newsCount", { count: list.news?.length ?? 0 }, `${list.news?.length ?? 0} news`);
    const isSaved = savedListIds.has(list.id);

    return (
      <article key={list.id} className={timelineStyles.listEntry}>
        <button
          type="button"
          className={timelineStyles.listEntryButton}
          aria-label={t("lists.openList", { name: listDisplayName }, `Open the list ${listDisplayName}`)}
        >
          <div className={timelineStyles.listEntryContent}>
            <div className={timelineStyles.listHeader}>
              <div className={timelineStyles.listInfo}>
                <h3 className={timelineStyles.listTitle}>{listDisplayName}</h3>
                <p className={timelineStyles.listMeta}>{newsCountLabel}</p>
              </div>
              {!isOwnProfile && !isSaved ? (
                <div className={timelineStyles.listHeaderActions}>
                  <button
                    type="button"
                    className={timelineStyles.listEntryMenuButton}
                    aria-label={t("lists.saveList", {}, "Save list")}
                    onClick={(event) => handleToggleSaveList(event, list)}
                  >
                    <i className="fa-regular fa-bookmark"></i>
                  </button>
                </div>
              ) : null}
              {!isOwnProfile && isSaved ? (
                <span className={timelineStyles.listEntryMenuButton} aria-hidden="true">
                  <i className="fa-solid fa-bookmark"></i>
                </span>
              ) : null}
            </div>
            <div className={timelineStyles.previewFrame}>
              {previewNews ? (
                <>
                  <div className={timelineStyles.previewHeadline}>
                    <span className={timelineStyles.previewSource}>{previewNews.displayName}<YouBadge handle={previewNews.handle} /></span>
                    <UserHandle handle={previewNews.handle} className={timelineStyles.previewHandle} />
                  </div>
                  <p
                    className={timelineStyles.previewExcerpt}
                    style={{
                      WebkitLineClamp: previewLineClamp,
                    }}
                  >
                    {previewNews.text}
                  </p>
                  {canShowMediaPreview && (
                    <div className={timelineStyles.previewMedia} aria-hidden>
                      {previewNews.media && (
                        <div
                          className={timelineStyles.previewImage}
                          style={{ backgroundImage: `url(${previewNews.media})` }}
                        />
                      )}
                      {previewNews.video && (
                        <div className={timelineStyles.previewVideoPlaceholder}>
                          <i className="fa-solid fa-video"></i>
                          <span>{t("common.video", {}, "Video")}</span>
                        </div>
                      )}
                      {Array.isArray(previewNews.links) && previewNews.links.length > 0 && (
                        <div className={timelineStyles.previewLinks}>
                          {previewNews.links.slice(0, 2).map((link) => {
                            const label = getLinkLabel(link);
                            return label ? (
                              <span key={label} className={timelineStyles.previewLinkItem}>
                                {label}
                              </span>
                            ) : null;
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  <span className={timelineStyles.previewHint}>{t("lists.openFullList", {}, "Open full list")}</span>
                </>
              ) : (
                <span className={timelineStyles.previewEmpty}>{t("lists.noSavedPosts", {}, "There are no saved posts yet.")}</span>
              )}
            </div>
          </div>
        </button>
      </article>
    );
  };

  return (
    <>
      {/*
        Sticks the tabs bar right below ProfileHeaderBar instead of at the
        same top offset (which is what previously made it slide up and cover
        the header bar): overriding --sticky-header-offset here shifts
        TabsNav's own sticky "top" down by the header bar's height.
      */}
      <div className={timelineStyles.tabsNavSticky}>
        <TabsNav
          ariaLabel={t("profile.sections", {}, "Profile sections")}
          variant="menu-panel"
          tabs={[
            {
              id: "news",
              label: t("tabs.news", {}, "News"),
              ariaControls: "profile-panel-news",
            },
            {
              id: "opinions",
              label: t("tabs.opinions", {}, "Opinions"),
              ariaControls: "profile-panel-opinions",
            },
            {
              id: "lists",
              label: t("tabs.lists", {}, "Lists"),
              ariaControls: "profile-panel-lists",
            },
          ]}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>
      <div className={timelineStyles.timelineSection}>
        {activeTab === "news" ? (
          <section
            id="profile-panel-news"
            role="tabpanel"
            tabIndex={0}
            aria-label={t("profile.aria.publications")}
          >
            {timelineEntries.length > 0 ? (
              <PostItemList
                type={POST_ITEM_TYPE.news}
                items={timelineEntries}
                postBehaviorContract={{
                  ...profileNewsPostBehaviorContract,
                  onOpenProfile,
                }}
                onEditNews={onEditNews}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>{t("profile.emptyActivity")}</div>
            )}
            {hasMoreTimeline ? (
              <button
                type="button"
                className={timelineStyles.showMore}
                onClick={loadMoreTimeline}
                disabled={isLoadingTimeline}
              >
                {isLoadingTimeline
                  ? t("profile.loadingMore", {}, "Loading…")
                  : t("profile.loadMore", {}, "Show more")}
              </button>
            ) : null}
            {timelineError ? (
              <div className={timelineStyles.emptyMessage}>
                {t("profile.timelineError", {}, "This timeline could not be loaded.")}
              </div>
            ) : null}
          </section>
        ) : activeTab === "opinions" ? (
          <section
            id="profile-panel-opinions"
            role="tabpanel"
            tabIndex={0}
            aria-label={t("profile.aria.opinions")}
          >
            {profileOpinions.length > 0 ? (
              <PostItemList
                type={POST_ITEM_TYPE.opinion}
                items={profileOpinions}
                postBehaviorContract={{
                  ...profileOpinionPostBehaviorContract,
                  onOpenProfile,
                }}
                onEditNews={onEditNews}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>
                {isLoadingOpinions
                  ? t("profile.loadingMore", {}, "Loading…")
                  : opinionsError
                    ? t("profile.timelineError", {}, "This timeline could not be loaded.")
                    : t("profile.emptyActivity")}
              </div>
            )}
          </section>
        ) : (
          <section
            id="profile-panel-lists"
            role="tabpanel"
            tabIndex={0}
            aria-label={t("profile.aria.lists")}
          >
            {profileLists.length > 0 ? (
              <div className={timelineStyles.profileListsOverview}>
                <div className={timelineStyles.profileListsGrid}>
                  {profileLists.map((list) => renderListPreview(list))}
                </div>
              </div>
            ) : (
              <div className={timelineStyles.emptyMessage}>{t("profile.emptyLists")}</div>
            )}
          </section>
        )}
      </div>
    </>
  );
}