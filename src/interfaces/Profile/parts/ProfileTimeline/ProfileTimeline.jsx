import { TabsNav } from "../../../../components/menus/TabsNav";
import {
  FEED_ITEM_TYPE,
  FeedItemList,
  OpinionDetailPanel,
  NewsDetailPanel,
} from "../../../../components/feeds";
import { getLinkLabel } from "../../../../features/lists/model/linkLabels";
import timelineStyles from "./ProfileTimeline.module.css";
import useProfileTimelineController from "./hooks/useProfileTimelineController";
import { useI18n } from "@/i18n/I18nContext";
import { getListDisplayName } from "../../../../features/lists/model/listFormatting";
import { formatDisplayHandle } from "../../../../utils/text";

/**
 * Renders Profile timeline tabs and embedded feed/list content.
 *
 * The timeline supports routed feed detail through behavior contracts and falls
 * back to embedded detail panels when routing is unavailable.
 *
 * @param {Object} props - Timeline props.
 * @param {string} props.activeTab - Active profile tab.
 * @param {Function} props.onTabChange - Parent tab change callback.
 * @param {Function} props.onRememberState - Parent state persistence callback.
 * @param {Object} props.profile - Current profile entity.
 * @param {boolean} props.isOwnProfile - Whether this timeline belongs to the auth user.
 * @param {Function} props.onEditNews - News/opinion edit callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @param {Function} props.onDetailVisibilityChange - Reports embedded detail visibility.
 * @returns {import("react").ReactElement} Profile timeline content.
 */
export default function ProfileTimeline({
  activeTab,
  onTabChange,
  onRememberState,
  profile,
  isOwnProfile: profileIsOwnProfile,
  onEditNews,
  onOpenProfile,
  onDetailVisibilityChange,
}) {
  const { t } = useI18n();
  const {
    detailConversationMode,
    selectedNews,
    selectedOpinion,
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    profileNewsFeedBehaviorContract,
    profileOpinionFeedBehaviorContract,
    handleCloseNewsDetail,
    handleCloseOpinionDetail,
    handleTabChange,
    handleToggleSaveList,
  } = useProfileTimelineController({
    profile,
    isOwnProfile: profileIsOwnProfile,
    activeTab,
    onTabChange,
    onRememberState,
    onDetailVisibilityChange,
  });

  const renderListPreview = (list) => {
    const listDisplayName = getListDisplayName(list, t);
    const previewNews = list.news?.[0] ?? null;
    const previewText = previewNews?.text ?? "";
    // Use content length to choose a realistic preview height without trimming
    // the source text; CSS line clamping handles display only.
    const previewLineClamp = Math.min(14, Math.max(3, Math.ceil(previewText.length / 70)));
    const canShowMediaPreview = Boolean(
      (previewNews?.media || previewNews?.video || previewNews?.links?.length) &&
        previewText.length < 650
    );
    const newsCountLabel = t("common.newsCount", { count: list.news?.length ?? 0 }, `${list.news?.length ?? 0} noticias`);
    const isSaved = savedListIds.has(list.id);

    return (
      <article key={list.id} className={timelineStyles.listEntry}>
        <button
          type="button"
          className={timelineStyles.listEntryButton}
          aria-label={t("lists.openList", { name: listDisplayName }, `Abrir la lista ${listDisplayName}`)}
        >
          <div className={timelineStyles.listEntryContent}>
            <div className={timelineStyles.listHeader}>
              <div className={timelineStyles.listInfo}>
                <h3 className={timelineStyles.listTitle}>{listDisplayName}</h3>
                <p className={timelineStyles.listMeta}>{newsCountLabel}</p>
              </div>
              {!isOwnProfile ? (
                <div className={timelineStyles.listHeaderActions}>
                  <button
                    type="button"
                    className={timelineStyles.listEntryMenuButton}
                    aria-label={isSaved ? t("lists.removeSavedList", {}, "Quitar lista de guardadas") : t("lists.saveList", {}, "Guardar lista")}
                    onClick={(event) => handleToggleSaveList(event, list)}
                  >
                    <i className={`${isSaved ? "fa-solid" : "fa-regular"} fa-bookmark`}></i>
                  </button>
                </div>
              ) : null}
            </div>
            <div className={timelineStyles.previewFrame}>
              {previewNews ? (
                <>
                  <div className={timelineStyles.previewHeadline}>
                    <span className={timelineStyles.previewSource}>{previewNews.displayName}</span>
                    <span className={timelineStyles.previewHandle}>{formatDisplayHandle(previewNews.handle)}</span>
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
                <span className={timelineStyles.previewEmpty}>{t("lists.noSavedPosts", {}, "Aún no hay publicaciones guardadas")}</span>
              )}
            </div>
          </div>
        </button>
      </article>
    );
  };

  if (selectedNews && activeTab === "news") {
    // Embedded fallback detail is only visible when routed feed detail did not
    // take over. It follows the same NewsDetailPanel contract as other views.
    return (
      <NewsDetailPanel
        className={timelineStyles.timelineDetail}
        news={selectedNews}
        onBack={handleCloseNewsDetail}
        backButtonAriaLabel={t("aria.backButton", {}, "Volver a la vista anterior")}
        initialConversationMode={detailConversationMode}
        autoFocusComposer={detailConversationMode === "discursion"}
      />
    );
  }

  if (selectedOpinion && activeTab === "opinions") {
    // Opinion detail uses its own panel because opinion entities have a
    // different rendering contract from news.
    return (
      <OpinionDetailPanel
        opinion={selectedOpinion}
        onBack={handleCloseOpinionDetail}
      />
    );
  }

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
          ariaLabel={t("profile.sections", {}, "Secciones del perfil")}
          variant="menu-panel"
          tabs={[
            {
              id: "news",
              label: t("tabs.news", {}, "Noticias"),
              ariaControls: "profile-panel-news",
            },
            {
              id: "opinions",
              label: t("tabs.opinions", {}, "Opiniones"),
              ariaControls: "profile-panel-opinions",
            },
            {
              id: "lists",
              label: t("tabs.lists", {}, "Listas"),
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
              <FeedItemList
                type={FEED_ITEM_TYPE.news}
                items={timelineEntries}
                feedBehaviorContract={{
                  ...profileNewsFeedBehaviorContract,
                  onOpenProfile,
                }}
                onEditNews={onEditNews}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>{t("profile.emptyActivity")}</div>
            )}
          </section>
        ) : activeTab === "opinions" ? (
          <section
            id="profile-panel-opinions"
            role="tabpanel"
            tabIndex={0}
            aria-label={t("profile.aria.opinions")}
          >
            {profileOpinions.length > 0 ? (
              <FeedItemList
                type={FEED_ITEM_TYPE.opinion}
                items={profileOpinions}
                feedBehaviorContract={{
                  ...profileOpinionFeedBehaviorContract,
                  onOpenProfile,
                }}
                onEditNews={onEditNews}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>{t("profile.emptyActivity")}</div>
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
