import { redirect } from "next/navigation";

// Compatibility alias — the dashboard is now the investor home.
export default function DashboardRedirect() {
  redirect("/app/home");
}
