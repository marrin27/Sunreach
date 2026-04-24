"use client";

import ProfilePage from "../../../../interfaces/Profile";
import NextRouteHost from "./NextRouteHost";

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
