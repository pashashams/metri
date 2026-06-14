import { redirect } from "next/navigation";

// Settings are folded into the profile screen.
export default function SettingsRedirect() {
  redirect("/app/profile");
}
