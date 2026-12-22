import { useState } from "react";
import { TabsNav } from "@/components/menus/TabsNav";
import ConfirmationDialog from "@/components/modals/ConfirmationDialog";
import useConfirmAction from "@/hooks/useConfirmAction";
import { useUserLists } from "@/features/lists/contexts/ListsUserContext";
import {
  POST_ITEM_TYPE,
  PostItemList,
} from "@/components/posts";
import ListItem from "@/components/lists/ListItem/ListItem";
import { useClientNavigate } from "@/application/routing/clientNavigation";
import { buildListPath } from "@/application/routing/viewPaths";
import timelineStyles from "./ProfileTimeline.module.css";
import useProfileTimelineController from "./hooks/useProfileTimelineController";
import { useI18n } from "@/i18n/I18nContext";

/**
 * Renders Profile timeline tabs and embedded post/list content.
 *
 * The timeline uses routed post detail through behavior contracts.
 * No embedded detail fallback panels.
 *
 * @param {Object} props - Timeline props.
 * @param {string} props.activeTab - Active profile tab.
 * @param {Function} props.onTabChange - Parent tab change callback.
 * @param {Function} props.onRememberState - Parent state persistence callback.
 * @param {Object} props.profile - Current profile entity.
 * @param {string} [props.profileUserId] - Backend user id used to page the timeline.
 * @param {boolean} props.isOwnProfile - Whether this timeline belongs to the auth user.
 * @param {Function} props.onEditNews - News/opinion edit callback.
 * @param {Function} props.onOpenProfile - Profile navigation callback.
 * @returns {import("react").ReactElement} Profile timeline content.
 */
export default function ProfileTimeline({
  activeTab,
  onTabChange,
  onRememberState,
  profile,
  profileUserId,
  isOwnProfile: profileIsOwnProfile,
  onEditNews,
  onOpenProfile,
}) {
  const { t } = useI18n();
  const {
    timelineEntries,
    profileOpinions,
    profileLists,
    isOwnProfile,
    savedListIds,
    profileNewsPostBehaviorContract,
    profileOpinionPostBehaviorContract,
    handleTabChange,
    handleToggleSaveList,
    hasMoreTimeline,
    isLoadingTimeline,
    timelineError,
    isLoadingOpinions,
    opinionsError,
    hasMoreOpinions,
    isLoadingMoreOpinions,
    moreOpinionsError,
    loadMoreOpinions,
    isLoadingLists,
    listsError,
    loadMoreTimeline,
  } = useProfileTimelineController({
    profile,
    profileUserId,
    isOwnProfile: profileIsOwnProfile,
    activeTab,
    onTabChange,
    onRememberState,
  });

  const navigate = useClientNavigate();
  const { removeList } = useUserLists();
  const [openMenuListId, setOpenMenuListId] = useState(null);
  const {
    pendingValue: listToDelete,
    isOpen: isDeleteListOpen,
    requestConfirm: requestDeleteList,
    cancelConfirm: cancelDeleteList,
    confirmAction: confirmDeleteList,
  } = useConfirmAction({
    onConfirm: async (list) => {
      try {
        await removeList(list.id);
      } catch (error) {
        console.error("List could not be deleted", error);
      }
    },
  });

  // Lists share a reusable row; opening one goes to its detail route,
  // and other users' public lists get a save toggle in the row's corner.
  const renderListPreview = (list) => {
    const isOwnList = Boolean(list.createdBy?.isCurrentUser);
    const canSaveList = !isOwnProfile && list.visibility === "public" && !isOwnList;

    return (
      <ListItem
        key={list.id}
        list={list}
        onOpenList={(listId) => navigate(buildListPath(listId))}
        onSaveList={canSaveList ? (target) => handleToggleSaveList(null, target) : undefined}
        isSaved={savedListIds.has(list.id)}
        isMenuOpen={isOwnList && openMenuListId === list.id}
        onToggleMenu={
          isOwnList
            ? (target) => setOpenMenuListId((current) => (current === target.id ? null : target.id))
            : undefined
        }
        onDelete={
          isOwnList
            ? (target) => {
                setOpenMenuListId(null);
                requestDeleteList(target);
              }
            : undefined
        }
      />
    );
  };

  return (
    <>
      {/*
        Sticks the tabs bar right below ProfileHeaderBar instead of at the
        same top offset (which is what previously made it slide up and cover
        the header bar): overriding --sticky-header-offset here shifts
        TabsNav's own sticky "top" down by the header bar's height.
      */}
      <div className={timelineStyles.tabsNavSticky}>
        <TabsNav
          ariaLabel={t("profile.sections", {}, "Profile sections")}
          variant="menu-panel"
          tabs={[
            {
              id: "news",
              label: t("tabs.news", {}, "News"),
              ariaControls: "profile-panel-news",
            },
            {
              id: "opinions",
              label: t("tabs.opinions", {}, "Opinions"),
              ariaControls: "profile-panel-opinions",
            },
            {
              id: "lists",
              label: t("tabs.lists", {}, "Lists"),
              ariaControls: "profile-panel-lists",
            },
          ]}
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>
      <div className={timelineStyles.timelineSection}>
        {activeTab === "news" ? (
          <section
            id="profile-panel-news"
            role="tabpanel"
            tabIndex={0}
            aria-label={t("profile.aria.publications")}
          >
            {timelineEntries.length > 0 ? (
              <PostItemList
                type={POST_ITEM_TYPE.news}
                items={timelineEntries}
                postBehaviorContract={{
                  ...profileNewsPostBehaviorContract,
                  onOpenProfile,
                }}
                onEditNews={onEditNews}
                loadMore={{
                  hasMore: hasMoreTimeline,
                  isLoading: isLoadingTimeline,
                  error: timelineError,
                  onLoadMore: loadMoreTimeline,
                }}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>{t("profile.emptyActivity")}</div>
            )}
            {timelineError ? (
              <div className={timelineStyles.emptyMessage}>
                {t("profile.timelineError", {}, "This timeline could not be loaded.")}
              </div>
            ) : null}
          </section>
        ) : activeTab === "opinions" ? (
          <section
            id="profile-panel-opinions"
            role="tabpanel"
            tabIndex={0}
            aria-label={t("profile.aria.opinions")}
          >
            {profileOpinions.length > 0 ? (
              <PostItemList
                type={POST_ITEM_TYPE.opinion}
                items={profileOpinions}
                postBehaviorContract={{
                  ...profileOpinionPostBehaviorContract,
                  onOpenProfile,
                }}
                onEditNews={onEditNews}
                loadMore={{
                  hasMore: hasMoreOpinions,
                  isLoading: isLoadingMoreOpinions,
                  error: moreOpinionsError,
                  onLoadMore: loadMoreOpinions,
                }}
              />
            ) : (
              <div className={timelineStyles.emptyMessage}>
                {isLoadingOpinions
                  ? t("profile.loadingMore", {}, "Loading…")
                  : opinionsError
                    ? t("profile.timelineError", {}, "This timeline could not be loaded.")
                    : t("profile.emptyActivity")}
              </div>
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
              <div className={timelineStyles.emptyMessage}>
                {isLoadingLists
                  ? t("profile.loadingMore", {}, "Loading…")
                  : listsError
                    ? t("profile.timelineError", {}, "This timeline could not be loaded.")
                    : t("profile.emptyLists")}
              </div>
            )}
          </section>
        )}
      </div>
      <ConfirmationDialog
        isOpen={isDeleteListOpen}
        title={t("lists.deleteListTitle", { name: listToDelete?.name ?? "" }, `Delete list "${listToDelete?.name ?? ""}"`)}
        description={t("lists.deleteListDescription", {}, "This action cannot be undone. Do you want to delete the list?")}
        confirmLabel={t("buttons.delete", {}, "Delete")}
        cancelLabel={t("buttons.cancel", {}, "Cancel")}
        onCancel={cancelDeleteList}
        onConfirm={confirmDeleteList}
      />
    </>
  );
}