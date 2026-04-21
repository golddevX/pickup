import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FeeSummary } from "@/components/FeeSummary";
import { ManagerNav } from "@/components/ManagerNav";
import { PageHeader } from "@/components/PageHeader";
import { PickupForm } from "@/components/PickupForm";
import { PickupPlayerList } from "@/components/PickupPlayerList";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import { duplicatePickup, requireHostProfile, updatePickupStatus } from "@/lib/platform-actions";
import { connectToDatabase } from "@/lib/mongodb";
import { roundUpToNearestThousand, serializeDoc } from "@/lib/utils";
import { Pickup } from "@/models/Pickup";
import { Registration } from "@/models/Registration";
import { Venue } from "@/models/Venue";

export const dynamic = "force-dynamic";

export default async function HostPickupManagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireHostProfile();
  await connectToDatabase();
  const { id } = await params;
  const [pickupRaw, venuesRaw, playersRaw] = await Promise.all([
    Pickup.findById(id).lean(),
    Venue.find().sort({ name: 1 }).lean(),
    Registration.find({ pickupId: id, status: { $ne: "cancelled" } }).sort({ status: 1, joinedAt: 1 }).lean()
  ]);
  if (!pickupRaw) notFound();
  const pickup: any = serializeDoc(pickupRaw);
  const venues = serializeDoc(venuesRaw) as any[];
  const players = serializeDoc(playersRaw) as any[];
  const confirmedCount = players.filter((player) => player.status === "confirmed").length;
  const amountDue = roundUpToNearestThousand(confirmedCount > 0 ? (pickup.courtFee + pickup.extraFee) / confirmedCount : 0);

  async function lockPickup() {
    "use server";
    await updatePickupStatus(id, "closed");
  }

  async function completePickup() {
    "use server";
    await updatePickupStatus(id, "completed");
  }

  async function duplicateCurrentPickup() {
    "use server";
    await duplicatePickup(id);
  }

  return (
    <>
      <ManagerNav />
      <AppShell className="py-8">
        <Link href="/host/dashboard" className="mb-5 inline-flex text-sm font-bold text-muted transition hover:text-mint">Back to dashboard</Link>
        <PageHeader
          title={pickup.title}
          action={
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={pickup.status} />
              <form action={duplicateCurrentPickup}><button className="btn-secondary" type="submit">Duplicate</button></form>
              <form action={lockPickup}><button className="btn-secondary" type="submit">Lock</button></form>
              <form action={completePickup}><button className="btn-primary" type="submit">Complete</button></form>
            </div>
          }
        />
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="space-y-5">
            <FeeSummary courtFee={pickup.courtFee + pickup.extraFee} confirmedCount={confirmedCount} amountDue={amountDue} />
            <PickupForm venues={venues} pickup={pickup} />
          </section>
          <SectionCard title="Players and payments">
            <PickupPlayerList players={players} pickupId={id} />
          </SectionCard>
        </div>
      </AppShell>
    </>
  );
}
