import { redirect } from "next/navigation";
import { ROUTE_PATHS } from "@/application/navigation/paths";

export default function Page() {
  redirect(ROUTE_PATHS.home);
}
