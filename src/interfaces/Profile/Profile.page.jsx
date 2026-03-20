import { useState } from "react";
import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Profile.module.css";
import shared from "../../shared/styles/PageScaffold.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { FeedMediaViewer } from "../../components/feeds";
import ConfirmationDialog from "../../components/uiUtils/ConfirmationDialog";
import { PostProfileProvider } from "../../shared/contexts/PostProfileContext";
import { OpinionProfileProvider } from "../../shared/contexts/OpinionProfileContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { getProfileByHandle } from "../../shared/data/repositories/profileRepository";
import { ProfileAsideRail, ProfileHeader, ProfileTimeline } from "./parts";
import ProfileEditorModal from "./parts/ProfileEditorModal";
import useProfileController from "./logic/useProfileController";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import { resolveViewStateScopeInitials } from "../../shared/contexts/viewStateScope.helpers";

export default function ProfilePage({
  showProfileBackButton = false,
  profileHandle,
  fallbackProfile,
  initialScrollTop = 0,
  initialActiveTab = "posts",
  onRememberState,
}) {
  const viewStateScope = useViewStateScope();
  const scopedInitials = resolveViewStateScopeInitials(viewStateScope, {
    initialScrollTop,
    initialActiveTab,
    onRememberState,
  });

  const controller = useProfileController({
    profileHandle,
    fallbackProfile,
    initialScrollTop: scopedInitials.initialScrollTop,
    initialActiveTab: scopedInitials.initialActiveTab,
    onRememberState: scopedInitials.onRememberState,
  });

  const { refs, activeTab, rememberProfileState, derivedData, detailActions, navigation, handlers } =
    controller;
  const [isTimelineDetailOpen, setIsTimelineDetailOpen] = useState(false);

  const profile = derivedData.profile;

  if (!profile) {
    return (
      <SidebarActionsProvider
        value={{
          onNavigate: navigation.handleNavigate,
          onAddNews: navigation.handleAddNews,
          onLogout: navigation.onLogout,
        }}
      >
        <div className={`${layoutStyles.page} ${shared.page}`.trim()}>
          <div className={`${layoutStyles.layout} ${shared.layout}`.trim()}>
            <NavigationSidebar className={layoutStyles.sidebarRail} />
            <div
              ref={refs.scrollContainerRef}
              className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.layoutContentArea}`.trim()}
            >
              <div className={threeColumnStyles.threeColumnMain}>
                <section className={styles.layoutProfileFeed} aria-label="Perfil no disponible">
                  <div className={shared.scrollArea}>
                    <div className={styles.viewEmptyMessage}>No se pudo localizar el perfil solicitado.</div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </SidebarActionsProvider>
    );
  }

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.onLogout,
      }}
    >
      <PostProfileProvider onOpenProfile={navigation.handleProfileOpen}>
        <OpinionProfileProvider onOpenProfile={navigation.handleProfileOpen}>
          <div className={`${layoutStyles.page} ${shared.page}`.trim()}>
            <div className={`${layoutStyles.layout} ${shared.layout}`.trim()}>
              <NavigationSidebar className={layoutStyles.sidebarRail} />

              <div
                ref={refs.scrollContainerRef}
                className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.layoutContentArea}`.trim()}
              >
                <div className={threeColumnStyles.threeColumnMain}>
                  <section className={styles.layoutProfileFeed} aria-label={`Perfil de ${profile.displayName}`}>
                    <div className={shared.scrollArea}>
                      {!isTimelineDetailOpen ? (
                        <ProfileHeader
                        profile={profile}
                        showProfileBackButton={showProfileBackButton}
                        isOwnProfile={derivedData.isOwnProfile}
                        isFollowing={detailActions.isFollowing}
                        notificationsEnabled={detailActions.notificationsEnabled}
                        profileMenuItems={derivedData.profileMenuItems}
                        hasProfileTags={derivedData.hasProfileTags}
                        profileTags={derivedData.profileTags}
                        reputationValue={derivedData.reputationValue}
                        reputationPercent={derivedData.reputationPercent}
                        reputationFrac={derivedData.reputationFrac}
                        onBack={handlers.handleBackClick}
                        onHeaderSearch={navigation.handleHeaderSearch}
                        onOpenCover={() => detailActions.handlers.handleOpenProfileMediaViewer("cover")}
                        onOpenAvatar={() => detailActions.handlers.handleOpenProfileMediaViewer("avatar")}
                        onOpenEditModal={detailActions.handlers.handleOpenEditModal}
                        onToggleNotifications={detailActions.handlers.handleToggleNotifications}
                        onToggleFollow={detailActions.handlers.handleToggleFollow}
                        onOpenReputationDialog={detailActions.handlers.handleOpenReputationDialog}
                        buildCropImageStyle={detailActions.handlers.buildCropImageStyle}
                        />
                      ) : null}
                      <ProfileTimeline
                        activeTab={activeTab}
                        onTabChange={handlers.handleTimelineTabChange}
                        onRememberState={rememberProfileState}
                        profile={profile}
                        onEditPost={handlers.handleEditTimelineEntry}
                        onDetailVisibilityChange={setIsTimelineDetailOpen}
                      />
                    </div>
                  </section>
                </div>

                <ProfileAsideRail
                  asideRef={refs.asideRef}
                  profile={profile}
                  layoutStyles={styles}
                  profileMenuItems={derivedData.profileMenuItems}
                  onSearchSubmit={navigation.handleAsideSearchSubmit}
                  onNavigate={navigation.handleNavigate}
                  onOpenProfile={(recommended) => {
                    const resolvedProfile = getProfileByHandle(recommended?.handle, recommended);
                    navigation.handleProfileOpen(resolvedProfile ?? recommended);
                  }}
                />
                <ProfileEditorModal
                  isOpen={detailActions.isEditModalOpen}
                  onRequestClose={detailActions.handlers.handleCloseEditModal}
                  profile={profile}
                  onSave={detailActions.handlers.handleSaveProfileChanges}
                />
              </div>
            </div>
            {detailActions.profileMediaViewer && detailActions.profileViewerPost ? (
              <FeedMediaViewer
                item={detailActions.profileViewerPost}
                mediaItems={detailActions.profileViewerMediaItems}
                activeIndex={0}
                showComments={false}
                allowNavigation={false}
                allowCommentsToggle={false}
                onClose={detailActions.handlers.handleCloseProfileMediaViewer}
              />
            ) : null}
            <ConfirmationDialog
              isOpen={detailActions.isUnfollowConfirmOpen}
              title={`Dejar de seguir a ${derivedData.profileDisplayName}`}
              description="Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde aquí."
              confirmLabel="Dejar de seguir"
              cancelLabel="Cancelar"
              onCancel={detailActions.handlers.handleCancelUnfollow}
              onConfirm={detailActions.handlers.handleConfirmUnfollow}
            />
            <ConfirmationDialog
              isOpen={detailActions.isReputationDialogOpen}
              title="Reputación del usuario"
              description="La reputación va de 0 a 120. Un valor bajo indica noticias falsas o de mala calidad, mientras que un valor alto indica noticias fiables y de buena calidad."
              closeLabel="Cerrar"
              onClose={detailActions.handlers.handleCloseReputationDialog}
            />
          </div>
        </OpinionProfileProvider>
      </PostProfileProvider>
    </SidebarActionsProvider>
  );
}
