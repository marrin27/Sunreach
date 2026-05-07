"use client";

import ProfilePage from "@/interfaces/Profile";
import NextRouteHost from "../shell/NextRouteHost";

/**
 * Next.js route wrapper for profile pages.
 *
 * The wrapper keeps the Profile interface mounted inside the same route host
 * used by other app-router pages while passing only route-derived profile
 * identity and tab hydration into the interface.
 *
 * @param {Object} props
 * @param {string} props.profileHandle Route profile handle.
 * @param {string} [props.initialActiveTab="news"] Initial tab from route/search state.
 * @returns {JSX.Element}
 */
export default function ProfileNextPage({ profileHandle, initialActiveTab = "news" }) {
  return (
    <NextRouteHost>
      <ProfilePage
        profileHandle={profileHandle}
        fallbackProfile={null}
        showProfileBackButton
        initialActiveTab={initialActiveTab}
      />
    </NextRouteHost>
  );
}
