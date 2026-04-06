import { notFound } from "next/navigation";
import ProfileNextPage from "../../src/app/next/ProfileNextPage";
import { hasProfileHandle } from "../../src/shared/repositories/profile/selectors";

export default function ProfileRoutePage({ params }) {
  const rawHandle = decodeURIComponent(params?.handle ?? "");

  if (!rawHandle.startsWith("@")) {
    notFound();
  }

  const cleanHandle = rawHandle.replace(/^@+/, "").trim();
  const normalizedHandle = cleanHandle ? `@${cleanHandle}` : null;

  if (!normalizedHandle || !hasProfileHandle(normalizedHandle)) {
    notFound();
  }

  return <ProfileNextPage profileHandle={normalizedHandle} />;
}
