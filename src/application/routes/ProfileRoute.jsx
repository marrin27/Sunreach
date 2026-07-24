"use client";

/**
 * @file Application route for ProfilePage.
 */
import ProfilePage from "@/interfaces/Profile";

/**
 * Renders Profile with route-derived identity, return context, and tab hydration.
 *
 * @param {Object} props
 * @param {string} [props.profileHandle] - Route profile handle.
 * @param {string} [props.profileUserId] - Backend user id from route query state.
 * @param {boolean} [props.hasReturnPath=false] - Whether the route carries a `returnTo` query param.
 * @param {string} [props.initialActiveTab="news"] - Initial tab from route/search state.
 * @returns {JSX.Element}
 */
export function ProfileViewRouteStandalone({
  profileHandle,
  profileUserId,
  hasReturnPath = false,
  initialActiveTab = "news",
}) {
  return (
    <ProfilePage
      profileHandle={profileHandle}
      profileUserId={profileUserId}
      fallbackProfile={null}
      hasReturnPath={hasReturnPath}
      initialActiveTab={initialActiveTab}
    />
  );
}

/**
 * Default Profile route entry.
 *
 * @param {Object} props
 * @param {string} [props.profileHandle] - Route profile handle.
 * @param {string} [props.profileUserId] - Backend user id from route query state.
 * @param {boolean} [props.hasReturnPath=false] - Whether the route carries a `returnTo` query param.
 * @param {string} [props.initialActiveTab="news"] - Initial tab from route/search state.
 * @returns {JSX.Element}
 */
export default function ProfileRoute(props) {
  return <ProfileViewRouteStandalone {...props} />;
}