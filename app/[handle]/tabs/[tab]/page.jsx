import { notFound } from "next/navigation";
import ProfileNextPage from "../../../../../src/app/next/ProfileNextPage";
import {
  normalizeProfileHandleFromParam,
  normalizeProfileTab,
} from "../../../../../src/app/next/profileRouteUtils";
import { hasProfileHandle } from "../../../../../src/shared/repositories/profile/selectors";

export default function ProfileTabRoutePage({ params }) {
  const normalizedHandle = normalizeProfileHandleFromParam(params?.handle);
  const normalizedTab = normalizeProfileTab(params?.tab);

  if (!normalizedHandle || !hasProfileHandle(normalizedHandle) || !normalizedTab) {
    notFound();
  }

  return <ProfileNextPage profileHandle={normalizedHandle} initialActiveTab={normalizedTab} />;
}
