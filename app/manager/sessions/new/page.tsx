import { redirect } from "next/navigation";

export default function LegacyNewManagerSessionPage() {
  redirect("/host/pickups/new");
}
