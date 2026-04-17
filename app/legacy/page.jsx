import { redirect } from "next/navigation";

export default function LegacyFallbackPage() {
  redirect("/home");
}
