import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { HostCard } from "@/components/HostCard";
import { PageHeader } from "@/components/PageHeader";
import { PickupCard } from "@/components/PickupCard";
import { SectionCard } from "@/components/SectionCard";
import { getVenueDetail } from "@/lib/platform";
import { formatMoney } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function VenueDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getVenueDetail(id);
  if (!data) notFound();
  const { venue, hosts, pickups } = data;

  return (
    <AppShell>
      <PageHeader eyebrow={venue.area} title={venue.name} description={venue.address} />
      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="surface p-5">
          <p className="text-sm font-bold text-muted">Default price</p>
          <p className="mt-2 text-2xl font-black text-mint">{formatMoney(venue.defaultPrice)}</p>
        </div>
        <div className="surface p-5 sm:col-span-2">
          <p className="text-sm font-bold text-muted">Amenities</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(venue.amenities ?? []).map((amenity: string) => <span key={amenity} className="rounded-lg bg-paper px-3 py-2 text-sm font-bold">{amenity}</span>)}
          </div>
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-[1fr_0.75fr]">
        <SectionCard title="Upcoming pickups" bodyClassName="grid gap-4 md:grid-cols-2">
          {pickups.map((pickup: any) => <PickupCard key={pickup._id} pickup={pickup} />)}
          {pickups.length === 0 ? <p className="text-sm font-semibold text-muted">No pickups at this venue.</p> : null}
        </SectionCard>
        <SectionCard title="Hosts using this venue" bodyClassName="space-y-4">
          {hosts.map((host: any) => <HostCard key={host._id} host={host} />)}
          {hosts.length === 0 ? <p className="text-sm font-semibold text-muted">No hosts yet.</p> : null}
        </SectionCard>
      </div>
    </AppShell>
  );
}
