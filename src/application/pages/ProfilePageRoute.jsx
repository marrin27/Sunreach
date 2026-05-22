"use client";

/**
 * @file Application route for ProfilePage.
 */
import ProfilePage from "@/interfaces/Profile";

/**
 * Renders Profile with route-derived identity and tab hydration.
 *
 * @param {Object} props
 * @param {string} props.profileHandle Route profile handle.
 * @param {string} [props.initialActiveTab="news"] Initial tab from route/search state.
 * @returns {JSX.Element}
 */
export function ProfilePageRouteStandalone({
  profileHandle,
  profileUserId,
  initialActiveTab = "news",
}) {
  return (
    <ProfilePage
      profileHandle={profileHandle}
      profileUserId={profileUserId}
      fallbackProfile={null}
      showProfileBackButton
      initialActiveTab={initialActiveTab}
    />
  );
}

/**
 * Default Profile route entry.
 *
 * @param {Object} props
 * @param {string} props.profileHandle Route profile handle.
 * @param {string} [props.initialActiveTab="news"] Initial tab from route/search state.
 * @returns {JSX.Element}
 */
export default function ProfilePageRoute(props) {
  return <ProfilePageRouteStandalone {...props} />;
}
