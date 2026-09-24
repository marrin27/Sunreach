import styles from "./Following.module.css";
import { NavigationSidebar } from "@/components/menus/NavigationSidebar";
import ConfirmationDialog from "@/components/uiUtils/ConfirmationDialog";
import AppThreeColumnScreen from "@/layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "@/components/menus/NavigationSidebar/context/SidebarActionsContext";
import FollowingUsersSection from "./parts/FollowingUsersSection/FollowingUsersSection";
import FollowingAside from "./parts/FollowingAside/FollowingAside";
import { useFollowingController } from "./hooks";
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
    followingLimit,
    canFollowMore,
    topExploreTrends,
    suggestedSources,
    navigation,
    detailActions,
  } = controller;

  const handleRowClick = (event, profile) => {
    if (!profile) {
      return;
    }

    if (event?.target?.closest?.('[data-following-control="true"]')) {
      return;
    }

    navigation.handleOpenProfile(profile);
  };

  const followingMain = (
    <FollowingUsersSection
      profiles={profiles}
      isLoading={controller.isLoadingProfiles}
      followingLimit={followingLimit}
      showFollowLimitNotice={detailActions.showFollowLimitNotice}
      canFollowMore={canFollowMore}
      hasFeedback={detailActions.hasFeedback}
      onRowClick={handleRowClick}
      onOpenProfile={navigation.handleOpenProfile}
      onToggleNotifications={detailActions.handleToggleNotifications}
      onToggleFollowing={detailActions.handleToggleFollowing}
      onDiscoverPeople={() => navigation.handleNavigate("explore")}
    />
  );

  const followingAside = (
    <FollowingAside
      topExploreTrends={topExploreTrends}
      suggestedSources={suggestedSources}
      onNavigate={navigation.handleNavigate}
      onOpenProfile={navigation.handleOpenProfile}
      onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
    />
  );

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: navigation.handleNavigate,
        onAddNews: navigation.handleAddNews,
        onLogout: navigation.handleLogout,
      }}
    >
      <>
        <AppThreeColumnScreen
          sidebar={<NavigationSidebar />}
          main={followingMain}
          aside={followingAside}
          scrollContainerRef={refs.scrollContainerRef}
          asideRef={refs.asideRef}
          pageClassName={styles.followingPage}
          layoutClassName={styles.followingLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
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
