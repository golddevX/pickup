import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { ManagerNav } from "@/components/ManagerNav";
import { PageHeader } from "@/components/PageHeader";
import { PickupForm } from "@/components/PickupForm";
import { requireHostProfile } from "@/lib/platform-actions";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeDoc } from "@/lib/utils";
import { Venue } from "@/models/Venue";

export const dynamic = "force-dynamic";

export default async function NewPickupPage() {
  await requireHostProfile();
  await connectToDatabase();
  const venues = serializeDoc(await Venue.find().sort({ name: 1 }).lean()) as any[];
  return (
    <>
      <ManagerNav />
      <AppShell className="max-w-4xl py-8">
        <Link href="/host/dashboard" className="mb-5 inline-flex text-sm font-bold text-muted transition hover:text-mint">Back to dashboard</Link>
        <PageHeader title="Create pickup" description="Set the schedule, venue, capacity, pricing and rules in one place." />
        <PickupForm venues={venues} />
      </AppShell>
    </>
  );
}
