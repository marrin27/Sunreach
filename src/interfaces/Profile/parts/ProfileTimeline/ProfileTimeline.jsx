import { TabsNav } from "../../../../components/menus/TabsNav";
import {
  FEED_ITEM_TYPE,
  FeedItemList,
  OpinionDetailPanel,
  NewsDetailPanel,
} from "../../../../components/feeds";
import { getLinkLabel } from "../../../../features/lists/feature-data/linkLabels";
import timelineStyles from "./ProfileTimeline.module.css";
import useProfileTimelineController from "./useProfileTimelineController";
import { useI18n } from "../../../../contexts/I18nContext";
import { getListDisplayName } from "../../../../features/lists/feature-data/listFormatting";

export default function ProfileTimeline({
  activeTab,
  onTabChange,
  onRememberState,
  profile,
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
    activeTab,
    onTabChange,
    onRememberState,
    onDetailVisibilityChange,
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
                    <span className={timelineStyles.previewHandle}>{previewNews.handle}</span>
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
                  <span className={timelineStyles.previewHint}>{t("lists.openFullList", {}, "Abrir lista completa")}</span>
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

  if (selectedOpinion && activeTab === "opiniones") {
    return (
      <OpinionDetailPanel
        opinion={selectedOpinion}
        onBack={handleCloseOpinionDetail}
      />
    );
  }

  return (
    <>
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
