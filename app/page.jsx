import { redirect } from "next/navigation";
import { ROUTE_PATHS } from "@/shared/routing/routePaths";

export default function Page() {
  redirect(ROUTE_PATHS.home);
}
