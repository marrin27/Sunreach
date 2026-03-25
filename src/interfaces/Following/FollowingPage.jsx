import styles from "./FollowingPage.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import ConfirmationDialog from "../../components/uiUtils/ConfirmationDialog";
import AppThreeColumnScreen from "../../shared/layout/AppThreeColumnScreen";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import FollowingProfilesSection from "./parts/FollowingProfilesSection/FollowingProfilesSection";
import FollowingAside from "./parts/FollowingAside/FollowingAside";
import useFollowingController from "./logic/useFollowingController";

export default function SiguiendoPage() {
  const controller = useFollowingController();
  const { refs, profiles, followingLimit, canFollowMore, topExploreTrends, navigation, detailActions } =
    controller;

  const handleRowClick = (event, profile) => {
    if (!profile) {
      return;
    }

    if (event?.target?.closest?.('[data-following-control="true"]')) {
      return;
    }

    navigation.handleOpenProfile(profile);
  };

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
          main={
            <FollowingProfilesSection
              profiles={profiles}
              followingLimit={followingLimit}
              showFollowLimitNotice={detailActions.showFollowLimitNotice}
              canFollowMore={canFollowMore}
              hasFeedback={detailActions.hasFeedback}
              onRowClick={handleRowClick}
              onOpenProfile={navigation.handleOpenProfile}
              onToggleNotifications={detailActions.handleToggleNotifications}
              onToggleFollowing={detailActions.handleToggleFollowing}
            />
          }
          aside={
            <FollowingAside
              topExploreTrends={topExploreTrends}
              onNavigate={navigation.handleNavigate}
              onOpenProfile={navigation.handleOpenProfile}
              onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
            />
          }
          scrollContainerRef={refs.scrollContainerRef}
          asideRef={refs.asideRef}
          pageClassName={styles.followingPage}
          layoutClassName={styles.followingLayout}
          contentClassName={styles.contentArea}
          asideClassName={styles.asideRail}
        />
        <ConfirmationDialog
          isOpen={detailActions.isUnfollowConfirmOpen}
          title={`Dejar de seguir a ${detailActions.pendingUnfollowProfile?.displayName ?? ""}`}
          description="Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde su ficha."
          confirmLabel="Dejar de seguir"
          cancelLabel="Cancelar"
          onCancel={detailActions.cancelUnfollowConfirm}
          onConfirm={detailActions.confirmUnfollow}
        />
      </>
    </SidebarActionsProvider>
  );
}
