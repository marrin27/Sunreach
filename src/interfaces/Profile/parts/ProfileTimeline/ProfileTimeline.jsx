import { TabsNav } from "../../../../components/menus/TabsNav";
import {
  FEED_ITEM_TYPE,
  FeedItemList,
  OpinionDetailPanel,
  PostDetailPanel,
} from "../../../../components/feeds";
import { getLinkLabel } from "../../../../shared/utils/links";
import timelineStyles from "./ProfileTimeline.module.css";
import useProfileTimelineLogic from "./ProfileTimeline.logic";

export default function ProfileTimeline({
  activeTab,
  onTabChange,
  onRememberState,
  profile,
  onEditPost,
  onDetailVisibilityChange,
}) {
  const {
    detailConversationMode,
    selectedPost,
    selectedOpinion,
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    handleSelectPost,
    handleSelectOpinion,
    handleOpenDiscussionShortcut,
    handleClosePostDetail,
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
    const previewPost = list.posts?.[0] ?? null;
    const previewText = previewPost?.text ?? "";
    const previewLineClamp = Math.min(14, Math.max(3, Math.ceil(previewText.length / 70)));
    const canShowMediaPreview = Boolean(
      (previewPost?.media || previewPost?.video || previewPost?.links?.length) &&
        previewText.length < 650
    );
    const postCountLabel = `${list.posts?.length ?? 0} noticias`;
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
                <p className={timelineStyles.listMeta}>{postCountLabel}</p>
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
              {previewPost ? (
                <>
                  <div className={timelineStyles.previewHeadline}>
                    <span className={timelineStyles.previewSource}>{previewPost.displayName}</span>
                    <span className={timelineStyles.previewHandle}>{previewPost.handle}</span>
                  </div>
                  <p
                    className={timelineStyles.previewExcerpt}
                    style={{
                      WebkitLineClamp: previewLineClamp,
                    }}
                  >
                    {previewPost.text}
                  </p>
                  {canShowMediaPreview && (
                    <div className={timelineStyles.previewMedia} aria-hidden>
                      {previewPost.media && (
                        <div
                          className={timelineStyles.previewImage}
                          style={{ backgroundImage: `url(${previewPost.media})` }}
                        />
                      )}
                      {previewPost.video && (
                        <div className={timelineStyles.previewVideoPlaceholder}>
                          <i className="fa-solid fa-video"></i>
                          <span>Video</span>
                        </div>
                      )}
                      {Array.isArray(previewPost.links) && previewPost.links.length > 0 && (
                        <div className={timelineStyles.previewLinks}>
                          {previewPost.links.slice(0, 2).map((link) => {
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

  if (selectedPost && activeTab === "posts") {
    return (
      <PostDetailPanel
        className={timelineStyles.timelineDetail}
        post={selectedPost}
        onBack={handleClosePostDetail}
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
            id: "posts",
            label: "Noticias",
            ariaControls: "profile-panel-posts",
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
        {activeTab === "posts" ? (
          <section
            id="profile-panel-posts"
            role="tabpanel"
            tabIndex={0}
            aria-label="Publicaciones del perfil"
          >
            {timelineEntries.length > 0 ? (
              <FeedItemList
                type={FEED_ITEM_TYPE.post}
                items={timelineEntries}
                onSelect={handleSelectPost}
                onOpenDiscussion={handleOpenDiscussionShortcut}
                onEditPost={onEditPost}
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
                onEditPost={onEditPost}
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
