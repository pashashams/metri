import { redirect } from "next/navigation";

// Reports are consolidated into the documents archive (and surfaced on home).
export default function ReportsRedirect() {
  redirect("/app/documents");
}
