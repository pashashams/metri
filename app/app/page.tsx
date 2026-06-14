import { redirect } from "next/navigation";

// /app → the investor home is the app's landing screen.
export default function AppIndex() {
  redirect("/app/home");
}
