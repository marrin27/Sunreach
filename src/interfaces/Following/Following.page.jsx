import styles from "./Following.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import ConfirmationDialog from "@/components/uiUtils/ConfirmationDialog";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import FollowingUsersSection from "./parts/FollowingUsersSection/FollowingUsersSection";
import FollowingAside from "./parts/FollowingAside/FollowingAside";
import { useFollowingController } from "./hooks";
import { useSidebarActionsValue } from "@/hooks/useSidebarActionsValue";
import { NAV_DESTINATIONS } from "@/application/navigation/sections";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders the Following page using the controller state and actions.
 *
 * Row clicks open the profile unless the interaction originated from one of the
 * follow/notification controls.
 *
 * @returns {import("react").ReactElement} Following page.
 */
export default function FollowingPage() {
  const { t } = useI18n();
  const controller = useFollowingController();
  const {
    refs,
    profiles,
    isLoadingProfiles,
    hasFollowingError,
    retryFollowingUsers,
    followingLimit,
    canFollowMore,
    topExploreTrends,
    featuredSources,
    featuredSourcesError,
    navigation,
    detailActions,
  } = controller;

  const handleRowClick = (event, profile) => {
    if (!profile) {
      return;
    }

    navigation.handleOpenProfile(profile);
  };

  const followingMain = (
    <FollowingUsersSection
      profiles={profiles}
      isLoading={isLoadingProfiles}
      hasError={hasFollowingError}
      onRetry={retryFollowingUsers}
      followingLimit={followingLimit}
      showFollowLimitNotice={detailActions.showFollowLimitNotice}
      canFollowMore={canFollowMore}
      hasFeedback={detailActions.hasFeedback}
      onRowClick={handleRowClick}
      onOpenProfile={navigation.handleOpenProfile}
      onToggleNotifications={detailActions.handleToggleNotifications}
      onToggleFollowing={detailActions.handleToggleFollowing}
      onDiscoverPeople={() => navigation.handleNavigate(NAV_DESTINATIONS.EXPLORE)}
    />
  );

  const followingAside = (
    <FollowingAside
      topExploreTrends={topExploreTrends}
      featuredSources={featuredSources}
      featuredSourcesError={featuredSourcesError}
      onNavigate={navigation.handleNavigate}
      onOpenProfile={navigation.handleOpenProfile}
      onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
    />
  );

  const sidebarActions = useSidebarActionsValue({
    onNavigate: navigation.handleNavigate,
    onAddPost: navigation.handleAddPost,
    onLogout: navigation.handleLogout,
  });

  return (
    <SidebarActionsProvider value={sidebarActions}>
      <>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={followingMain}
          aside={followingAside}
          scrollContainerRef={refs.scrollContainerRef}
          asideRef={refs.asideRef}
          layoutClassName={styles.followingLayout}
          contentClassName={styles.contentArea}
        />
        <ConfirmationDialog
          isOpen={detailActions.isUnfollowConfirmOpen}
          title={t("profile.unfollowTitle", { name: detailActions.pendingUnfollowUser?.displayName ?? "" }, "Unfollow {{name}}")}
          description={t("profile.unfollowDescription", {}, "This action will stop notifications and featured activity from this profile from appearing in your post. You can follow it again at any time from its profile page.")}
          confirmLabel={t("profile.unfollow", {}, "Unfollow")}
          cancelLabel={t("buttons.cancel", {}, "Cancel")}
          onCancel={detailActions.cancelUnfollowConfirm}
          onConfirm={detailActions.confirmUnfollow}
        />
      </>
    </SidebarActionsProvider>
  );
}
