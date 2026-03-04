import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Siguiendo.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import ConfirmationDialog from "../../components/uiUtils/ConfirmationDialog";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import FollowingProfilesSection from "./parts/FollowingProfilesSection/FollowingProfilesSection";
import FollowingAside from "./parts/FollowingAside/FollowingAside";
import useSiguiendoController from "./logic/useSiguiendoController";

export default function SiguiendoPage() {
  const controller = useSiguiendoController();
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
      <div className={`${layoutStyles.page} ${styles.followingPage}`}>
        <div className={`${layoutStyles.layout} ${styles.followingLayout}`}>
          <NavigationSidebar className={layoutStyles.sidebarRail} />

          <div
            ref={refs.scrollContainerRef}
            className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
          >
            <div className={threeColumnStyles.threeColumnMain}>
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
            </div>

            <FollowingAside
              asideRef={refs.asideRef}
              topExploreTrends={topExploreTrends}
              onNavigate={navigation.handleNavigate}
              onOpenProfile={navigation.handleOpenProfile}
              onAsideSearchSubmit={navigation.handleAsideSearchSubmit}
            />
          </div>
        </div>

        <ConfirmationDialog
          isOpen={detailActions.isUnfollowConfirmOpen}
          title={`Dejar de seguir a ${detailActions.pendingUnfollowProfile?.displayName ?? ""}`}
          description="Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde su ficha."
          confirmLabel="Dejar de seguir"
          cancelLabel="Cancelar"
          onCancel={detailActions.cancelUnfollowConfirm}
          onConfirm={detailActions.confirmUnfollow}
        />
      </div>
    </SidebarActionsProvider>
  );
}
