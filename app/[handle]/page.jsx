import { notFound } from "next/navigation";
import ProfileNextPage from "../../src/app/next/ProfileNextPage";
import { normalizeProfileHandleFromParam } from "../../src/app/next/profileRouteUtils";
import { hasProfileHandle } from "../../src/shared/repositories/profile/selectors";

export default function ProfileRoutePage({ params }) {
  const normalizedHandle = normalizeProfileHandleFromParam(params?.handle);

  if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
    notFound();
  }

  return <ProfileNextPage profileHandle={normalizedHandle} />;
}
