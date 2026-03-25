import { TabsNav } from "../../../../components/menus/TabsNav";
import {
  FEED_ITEM_TYPE,
  FeedItemList,
  OpinionDetailPanel,
  NewsDetailPanel,
} from "../../../../components/feeds";
import { getLinkLabel } from "../../../../shared/utils/links";
import timelineStyles from "./ProfileTimeline.module.css";
import useProfileTimelineLogic from "./ProfileTimeline.logic";

export default function ProfileTimeline({
  activeTab,
  onTabChange,
  onRememberState,
  profile,
  onEditNews,
  onDetailVisibilityChange,
}) {
  const {
    detailConversationMode,
    selectedNews,
    selectedOpinion,
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    handleSelectNews,
    handleSelectOpinion,
    handleOpenDiscussionShortcut,
    handleCloseNewsDetail,
    handleCloseOpinionDetail,
    handleTabChange,
    handleToggleSaveList,
  } = useProfileTimelineLogic({
    profile,
    activeTab,
    onTabChange,
    onRememberState,
    onDetailVisibilityChange,
  });

  const renderListPreview = (list) => {
    const previewNews = list.news?.[0] ?? null;
    const previewText = previewNews?.text ?? "";
    const previewLineClamp = Math.min(14, Math.max(3, Math.ceil(previewText.length / 70)));
    const canShowMediaPreview = Boolean(
      (previewNews?.media || previewNews?.video || previewNews?.links?.length) &&
        previewText.length < 650
    );
    const newsCountLabel = `${list.news?.length ?? 0} noticias`;
    const isSaved = savedListIds.has(list.id);

    return (
      <article key={list.id} className={timelineStyles.listEntry}>
        <button
          type="button"
          className={timelineStyles.listEntryButton}
          aria-label={`Abrir la lista ${list.name}`}
        >
          <div className={timelineStyles.listEntryContent}>
            <div className={timelineStyles.listHeader}>
              <div className={timelineStyles.listInfo}>
                <h3 className={timelineStyles.listTitle}>{list.name}</h3>
                <p className={timelineStyles.listMeta}>{newsCountLabel}</p>
              </div>
              {!isOwnProfile ? (
                <div className={timelineStyles.listHeaderActions}>
                  <button
                    type="button"
                    className={timelineStyles.listEntryMenuButton}
                    aria-label={isSaved ? "Quitar lista de guardadas" : "Guardar lista"}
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
                          <span>Video</span>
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
                  <span className={timelineStyles.previewHint}>Abrir lista completa</span>
                </>
              ) : (
                <span className={timelineStyles.previewEmpty}>Aún no hay publicaciones guardadas</span>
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
        backButtonAriaLabel="Volver al perfil"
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
        ariaLabel="Secciones del perfil"
        variant="menu-panel"
        tabs={[
          {
            id: "news",
            label: "Noticias",
            ariaControls: "profile-panel-news",
          },
          {
            id: "opiniones",
            label: "Opiniones",
            ariaControls: "profile-panel-opiniones",
          },
          {
            id: "listas",
            label: "Listas",
            ariaControls: "profile-panel-listas",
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
            aria-label="Publicaciones del perfil"
          >
            {timelineEntries.length > 0 ? (
              <FeedItemList
                type={FEED_ITEM_TYPE.news}
                items={timelineEntries}
                onSelect={handleSelectNews}
                onOpenDiscussion={handleOpenDiscussionShortcut}
                onEditNews={onEditNews}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>Aún no hay actividad pública para mostrar.</div>
            )}
          </section>
        ) : activeTab === "opiniones" ? (
          <section
            id="profile-panel-opiniones"
            role="tabpanel"
            tabIndex={0}
            aria-label="Opiniones del perfil"
          >
            {profileOpinions.length > 0 ? (
              <FeedItemList
                type={FEED_ITEM_TYPE.opinion}
                items={profileOpinions}
                onSelect={handleSelectOpinion}
                onEditNews={onEditNews}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>Aún no hay actividad pública para mostrar.</div>
            )}
          </section>
        ) : (
          <section
            id="profile-panel-listas"
            role="tabpanel"
            tabIndex={0}
            aria-label="Listas del perfil"
          >
            {profileLists.length > 0 ? (
              <div className={timelineStyles.profileListsOverview}>
                <div className={timelineStyles.profileListsGrid}>
                  {profileLists.map((list) => renderListPreview(list))}
                </div>
              </div>
            ) : (
              <div className={timelineStyles.emptyMessage}>Aún no hay listas públicas para mostrar.</div>
            )}
          </section>
        )}
      </div>
    </>
  );
}
