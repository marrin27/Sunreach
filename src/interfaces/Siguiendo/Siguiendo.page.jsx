import { useEffect, useMemo, useRef, useState } from "react";

import layoutStyles from "../../shared/styles/AppLayout.module.css";
import threeColumnStyles from "../../shared/styles/ThreeColumnLayout.module.css";
import styles from "./Siguiendo.module.css";
import { NavigationSidebar } from "../../components/menus/NavigationSidebar";
import ConfirmationDialog from "../../components/uiUtils/ConfirmationDialog";
import { FOLLOWING_PROFILES } from "../../shared/data/following";
import { getExploreParaTiTopTrends } from "../../shared/data/explore";
import { LIMITS } from "../../shared/config/constants";
import { getProfileByHandle } from "../../shared/data/profiles";
import useParallelAsideScroll from "../../shared/utils/useParallelAsideScroll";
import { useScrollRestore } from "../../shared/hooks/useScrollRestore";
import useProfileNavigation from "../../shared/hooks/useProfileNavigation";
import useRememberState from "../../shared/hooks/useRememberState";
import useConfirmAction from "../../shared/hooks/useConfirmAction";
import useViewNavigationActions from "../../shared/hooks/useViewNavigationActions";
import useTransientFeedback from "../../shared/hooks/useTransientFeedback";
import usePersistOnUnmount from "../../shared/hooks/usePersistOnUnmount";
import { useAppShell } from "../../shared/contexts/AppShellContext";
import { SidebarActionsProvider } from "../../shared/contexts/SidebarActionsContext";
import { useViewStateScope } from "../../shared/contexts/ViewStateScopeContext";
import {
  buildFollowingProfiles,
  buildInitialProfilePreferences,
  buildProfileDefaults,
} from "./Siguiendo.logic";
import FollowingProfilesSection from "./parts/FollowingProfilesSection/FollowingProfilesSection";
import FollowingAside from "./parts/FollowingAside/FollowingAside";

export default function SiguiendoPage() {
  const {
    onNavigateSection,
    onLogout,
    onRequestAddNews,
    onOpenProfile,
    onSubmitGlobalSearch,
  } = useAppShell();
  const viewStateScope = useViewStateScope();
  const resolvedInitialScrollTop = viewStateScope?.initialScrollTop ?? 0;
  const resolvedRememberState = viewStateScope?.onRememberState;
  const scrollContainerRef = useRef(null);
  const asideRef = useRef(null);

  const didRememberRef = useRef(false);
  const topExploreTrends = useMemo(() => getExploreParaTiTopTrends(), []);

  useParallelAsideScroll({ asideRef, scrollContainerRef });
  const { rememberState } = useScrollRestore({
    scrollContainerRef,
    initialScrollTop: resolvedInitialScrollTop,
    isDetailOpen: false,
  });

  const { remember: rememberFollowingState } = useRememberState({
    rememberState,
    didRememberRef,
    onRememberState: resolvedRememberState,
  });

  usePersistOnUnmount({
    didRememberRef,
    persist: rememberFollowingState,
  });

  const [profilePreferences, setProfilePreferences] = useState(() =>
    buildInitialProfilePreferences(FOLLOWING_PROFILES)
  );
  const profileDefaults = useMemo(() => buildProfileDefaults(FOLLOWING_PROFILES), []);

  const profiles = useMemo(
    () => buildFollowingProfiles(FOLLOWING_PROFILES, profilePreferences),
    [profilePreferences]
  );

  const followingCount = useMemo(
    () => profiles.filter((profile) => profile.isFollowing).length,
    [profiles]
  );
  const canFollowMore = followingCount < LIMITS.followingMaxProfiles;
  const [showFollowLimitNotice, setShowFollowLimitNotice] = useState(false);
  const { hasFeedback, triggerFeedback } = useTransientFeedback({ durationMs: 700 });

  const updateFollowingState = (profileId, nextIsFollowing) => {
    setProfilePreferences((previous) => {
      const current = previous[profileId] ?? {};
      const defaults = profileDefaults.get(profileId) ?? {
        notificationsEnabled: true,
      };

      const nextNotificationsEnabled = nextIsFollowing
        ? current.notificationsEnabled ?? defaults.notificationsEnabled
        : false;

      return {
        ...previous,
        [profileId]: {
          ...current,
          isFollowing: nextIsFollowing,
          notificationsEnabled: nextNotificationsEnabled,
        },
      };
    });
    triggerFeedback(profileId, "following");
  };

  const {
    pendingValue: pendingUnfollowId,
    isOpen: isUnfollowConfirmOpen,
    requestConfirm: requestUnfollowConfirm,
    cancelConfirm: cancelUnfollowConfirm,
    confirmAction: confirmUnfollow,
  } = useConfirmAction({
    onConfirm: (profileId) => {
      if (!profileId) {
        return;
      }

      updateFollowingState(profileId, false);
    },
  });

  const pendingUnfollowProfile = useMemo(
    () => profiles.find((profile) => profile.id === pendingUnfollowId) ?? null,
    [pendingUnfollowId, profiles]
  );

  const { handleNavigate, handleAddNews, handleLogout, handleAsideSearchSubmit } =
    useViewNavigationActions({
      rememberState: rememberFollowingState,
      didRememberRef,
      onNavigateSection,
      onRequestAddNews,
      onLogout,
      onSubmitGlobalSearch,
      originView: "following",
      originSection: "Siguiendo",
    });

  const handleToggleNotifications = (profileId) => {
    setProfilePreferences((previous) => {
      const current = previous[profileId] ?? {};
      if (current.isFollowing === false) {
        return previous;
      }

      const nextNotificationsEnabled = !(current.notificationsEnabled !== false);
      return {
        ...previous,
        [profileId]: {
          ...current,
          notificationsEnabled: nextNotificationsEnabled,
        },
      };
    });
    triggerFeedback(profileId, "notifications");
  };

  const handleToggleFollowing = (profileId) => {
    const currentPreferences = profilePreferences[profileId] ?? {};
    const isCurrentlyFollowing = currentPreferences.isFollowing !== false;

    if (!isCurrentlyFollowing && !canFollowMore) {
      setShowFollowLimitNotice(true);
      return;
    }

    if (isCurrentlyFollowing) {
      requestUnfollowConfirm(profileId);
      return;
    }

    updateFollowingState(profileId, true);
  };

  const _openProfile = useProfileNavigation({
    onOpenProfile,
    rememberState: rememberFollowingState,
    originView: "following",
    originSection: "Siguiendo",
    markRememberedRef: didRememberRef,
  });

  const handleOpenProfile = (profile) => {
    if (!profile) return;
    const resolvedProfile = getProfileByHandle(profile.handle, profile) ?? profile;
    _openProfile({
      id: resolvedProfile.id ?? resolvedProfile.handle ?? profile.id,
      displayName: resolvedProfile.displayName,
      handle: resolvedProfile.handle,
    });
  };

  const handleRowClick = (event, profile) => {
    if (!profile) {
      return;
    }

    if (event?.target?.closest?.('[data-following-control="true"]')) {
      return;
    }

    handleOpenProfile(profile);
  };

  useEffect(() => {
    if (canFollowMore) {
      setShowFollowLimitNotice(false);
    }
  }, [canFollowMore]);

  useEffect(() => {
    if (!pendingUnfollowId) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        cancelUnfollowConfirm();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [cancelUnfollowConfirm, pendingUnfollowId]);

  return (
    <SidebarActionsProvider
      value={{
        onNavigate: handleNavigate,
        onAddNews: handleAddNews,
        onLogout: handleLogout,
      }}
    >
      <div className={`${layoutStyles.page} ${styles.followingPage}`}>
        <div className={`${layoutStyles.layout} ${styles.followingLayout}`}>
          <NavigationSidebar className={layoutStyles.sidebarRail} />

          <div
            ref={scrollContainerRef}
            className={`${layoutStyles.contentRegion} ${threeColumnStyles.threeColumnLayout} ${styles.contentArea}`.trim()}
          >
            <div className={threeColumnStyles.threeColumnMain}>
              <FollowingProfilesSection
                profiles={profiles}
                followingLimit={LIMITS.followingMaxProfiles}
                showFollowLimitNotice={showFollowLimitNotice}
                canFollowMore={canFollowMore}
                hasFeedback={hasFeedback}
                onRowClick={handleRowClick}
                onOpenProfile={handleOpenProfile}
                onToggleNotifications={handleToggleNotifications}
                onToggleFollowing={handleToggleFollowing}
              />
            </div>

            <FollowingAside
              asideRef={asideRef}
              topExploreTrends={topExploreTrends}
              onNavigate={handleNavigate}
              onOpenProfile={handleOpenProfile}
              onAsideSearchSubmit={handleAsideSearchSubmit}
            />
          </div>
        </div>

        <ConfirmationDialog
          isOpen={isUnfollowConfirmOpen}
          title={`Dejar de seguir a ${pendingUnfollowProfile?.displayName ?? ""}`}
          description="Esta acción detendrá los avisos y la actividad destacada de este perfil en tu inicio. Podrás volver a seguirlo en cualquier momento desde su ficha."
          confirmLabel="Dejar de seguir"
          cancelLabel="Cancelar"
          onCancel={cancelUnfollowConfirm}
          onConfirm={confirmUnfollow}
        />
      </div>
    </SidebarActionsProvider>
  );
}
