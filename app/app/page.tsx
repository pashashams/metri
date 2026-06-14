import { redirect } from "next/navigation";

// /app → the dashboard is the app's home.
export default function AppHome() {
  redirect("/app/dashboard");
}
