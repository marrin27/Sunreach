import { useState } from "react";
import styles from "./Profile.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import { FeedMediaViewer } from "../../components/feeds";
import ConfirmationDialog from "../../components/uiUtils/ConfirmationDialog";
import { NewsProfileProvider } from "@/components/feeds/profileActions/NewsProfileContext";
import { OpinionProfileProvider } from "@/components/feeds/profileActions/OpinionProfileContext";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import { getUserByHandle } from "@/features/user/repositories";
import { ProfileAsideRail, ProfileHeader, ProfileTimeline, ProfileUnavailableState } from "./parts";
import ProfileEditorModal from "./parts/ProfileEditorModal";
import { useProfileController } from "./hooks";
import { useViewStateScope } from "@/application/state/context/ViewStateScopeContext";
import { resolveViewStateScopeInitials } from "@/application/state/context/viewStateScope.helpers";
import AppThreeColumnScreen from "../../layout/AppThreeColumnScreen";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Profile interface.
 *
 * Composes the profile header, timeline, aside rail, editor, media viewer, and
 * confirmation dialogs inside the shared three-column shell. Stateful behavior
 * is delegated to `useProfileController` so this file stays focused on layout
 * and provider wiring. The header back button is shown for any profile except
 * your own when reached without a return path (e.g. via the sidebar).
 *
 * @param {Object} props - Component props.
 * @param {boolean} [props.hasReturnPath=false] - Whether the route carries a `returnTo` query param.
 * @param {string} props.profileHandle - Profile handle to display.
 * @param {string} [props.profileUserId] - Backend user id from route query state.
 * @param {Object} [props.fallbackProfile] - Fallback profile data from route state.
 * @param {number} [props.initialScrollTop=0] - Initial scroll position.
 * @param {string} [props.initialActiveTab="news"] - Initial active tab.
 * @param {Function} [props.onRememberState] - Callback to remember profile state.
 * @returns {import("react").ReactElement} Profile screen.
 */
export default function ProfilePage({
  hasReturnPath = false,
  profileHandle,
  profileUserId,
  fallbackProfile,
  initialScrollTop = 0,
  initialActiveTab = "news",
  onRememberState,
}) {
  const { t } = useI18n();
  const viewStateScope = useViewStateScope();
  // Route scopes can override props after profile navigation restores state;
  // resolve that once before creating the controller.
  const scopedInitials = resolveViewStateScopeInitials(viewStateScope, {
    initialScrollTop,
    initialActiveTab,
    onRememberState,
  });

  const controller = useProfileController({
    profileHandle,
    profileUserId,
    fallbackProfile,
    initialScrollTop: scopedInitials.initialScrollTop,
    initialActiveTab: scopedInitials.initialActiveTab,
    onRememberState: scopedInitials.onRememberState,
  });

  const { refs, activeTab, rememberProfileState, derivedData, detailActions, navigation, handlers } =
    controller;
  const [isTimelineDetailOpen, setIsTimelineDetailOpen] = useState(false);

  const profile = derivedData.profile;

  // Own profile reached without return context (e.g. via the sidebar) has
  // nowhere meaningful to go back to, so the arrow stays hidden. Any other
  // profile, or your own profile reached with a return path (from a card,
  // a link, etc.), always shows it.
  const showBackButton = derivedData.isOwnProfile ? hasReturnPath : true;

 if (!profile) {
    const emptyMain = (
      <section className={styles.layoutProfileFeed} aria-label={t("messages.unavailableProfile", {}, "Perfil no disponible")}>
        <div className={styles.scrollArea}>
          <ProfileUnavailableState
            hasResolvedIdentity={derivedData.hasResolvedIdentity}
            isProfileLoading={derivedData.isProfileLoading}
            profileLoadError={derivedData.profileLoadError}
            onRetry={derivedData.retryProfileLoad}
            handle={derivedData.normalizedHandle}
            showBackButton={showBackButton}
            onBack={handlers.handleBackClick}
          />
        </div>
      </section>
    );

    return (
      <SidebarActionsProvider
        value={{
          onNavigate: navigation.handleNavigate,
          onAddNews: navigation.handleAddNews,
          onLogout: navigation.onLogout,
        }}
      >
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={emptyMain}
          aside={null}
          scrollContainerRef={refs.scrollContainerRef}
          pageClassName={styles.profilePage}
          layoutClassName={styles.profileLayout}
          contentClassName={styles.layoutContentArea}
        />
      </SidebarActionsProvider>
    );
  }

  const profileMain = (
    <section className={styles.layoutProfileFeed} aria-label={`${t("nav.items.profile", {}, "Perfil")} ${t("common.of", { name: profile.displayName }, `de ${profile.displayName}`)}`}>
      <div className={styles.scrollArea}>
        {!isTimelineDetailOpen ? (
          // Hide the header while an embedded timeline detail is open to match
          // the full-column detail pattern used by other interfaces.
          <ProfileHeader
            profile={profile}
            showProfileBackButton={showBackButton}            isOwnProfile={derivedData.isOwnProfile}
            isFollowing={detailActions.isFollowing}
            notificationsEnabled={detailActions.notificationsEnabled}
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
          isOwnProfile={derivedData.isOwnProfile}
          onEditNews={handlers.handleEditTimelineEntry}
          onOpenProfile={navigation.handleProfileOpen}
          onDetailVisibilityChange={setIsTimelineDetailOpen}
        />
      </div>
    </section>
  );

  const profileAside = (
    <ProfileAsideRail
      profile={profile}
      layoutStyles={styles}
      onSearchSubmit={navigation.handleAsideSearchSubmit}
      onNavigate={navigation.handleNavigate}
      onOpenProfile={(recommended) => {
        // Aside recommendations are profile projections; resolve the canonical
        // profile before delegating to the shared profile navigation contract.
        const resolvedUser = getUserByHandle(recommended?.handle, recommended);
        navigation.handleProfileOpen(resolvedUser ?? recommended);
      }}
    />
  );

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.onLogout,
      }}
    >
      <NewsProfileProvider onOpenProfile={navigation.handleProfileOpen}>
        <OpinionProfileProvider onOpenProfile={navigation.handleProfileOpen}>
          <AppThreeColumnScreen
            sidebar={<NavigationSidebar />}
            main={profileMain}
            aside={profileAside}
            scrollContainerRef={refs.scrollContainerRef}
            asideRef={refs.asideRef}
            pageClassName={styles.profilePage}
            layoutClassName={styles.profileLayout}
            contentClassName={styles.layoutContentArea}
          />
          <ProfileEditorModal
            isOpen={detailActions.isEditModalOpen}
            onRequestClose={detailActions.handlers.handleCloseEditModal}
            profile={profile}
            onSave={detailActions.handlers.handleSaveProfileChanges}
          />
            {detailActions.profileMediaViewer && detailActions.profileViewerNews ? (
              <FeedMediaViewer
                item={detailActions.profileViewerNews}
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
              title={t("profile.unfollowTitle", { name: derivedData.profileDisplayName }, `Unfollow a ${derivedData.profileDisplayName}`)}
              description={t("profile.unfollowDescription", {}, "Esta acción detendrá los avisos and the actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde aquí.")}
              confirmLabel={t("profile.unfollow", {}, "Unfollow")}
              cancelLabel={t("buttons.cancel", {}, "Cancel")}
              onCancel={detailActions.handlers.handleCancelUnfollow}
              onConfirm={detailActions.handlers.handleConfirmUnfollow}
            />
            <ConfirmationDialog
              isOpen={detailActions.isReputationDialogOpen}
              title={t("profile.userReputation", {}, "Reputación del usuario")}
              description={t("profile.reputationDescription", {}, "La reputación va de 0 a 120. Un valor bajo indica noticias falsas o de mala calidad, mientras que un valor alto indica noticias fiables y de buena calidad.")}
              closeLabel={t("buttons.close", {}, "Cerrar")}
              onClose={detailActions.handlers.handleCloseReputationDialog}
            />
        </OpinionProfileProvider>
      </NewsProfileProvider>
    </SidebarActionsProvider>
  );
}
