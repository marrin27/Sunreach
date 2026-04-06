"use client";

import ProfilePage from "../../interfaces/Profile";
import NextRouteHost from "./NextRouteHost";

export default function ProfileNextPage({ profileHandle }) {
  return (
    <NextRouteHost>
      <ProfilePage
        profileHandle={profileHandle}
        fallbackProfile={null}
        showProfileBackButton
      />
    </NextRouteHost>
  );
}
