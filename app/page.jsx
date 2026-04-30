import { redirect } from "next/navigation";
import { ROUTE_PATHS } from "@/app/next/routing/helpers/routePaths";

export default function Page() {
  redirect(ROUTE_PATHS.home);
}
