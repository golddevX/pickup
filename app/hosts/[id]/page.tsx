import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { PickupCard } from "@/components/PickupCard";
import { SectionCard } from "@/components/SectionCard";
import { followHost } from "@/lib/platform-actions";
import { getHostDetail } from "@/lib/platform";
import { sportLabel } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HostProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getHostDetail(id);
  if (!data) notFound();
  const { host, pickups, followers } = data;

  async function followCurrentHost() {
    "use server";
    await followHost(id);
  }

  return (
    <AppShell>
      <PageHeader
        eyebrow={host.isVerified ? "Verified host" : "Host"}
        title={host.displayName}
        description={host.bio}
        action={
          <form action={followCurrentHost}>
            <button className="btn-primary" type="submit">Follow host</button>
          </form>
        }
      />
      <section className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="surface p-5">
          <p className="text-sm font-bold text-muted">Followers</p>
          <p className="mt-2 text-3xl font-black">{followers}</p>
        </div>
        <div className="surface p-5 sm:col-span-2">
          <p className="text-sm font-bold text-muted">Sports and areas</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {host.sportTypes.map((sport: string) => <span key={sport} className="rounded-lg bg-paper px-3 py-2 text-sm font-bold">{sportLabel(sport)}</span>)}
            {host.areas.map((area: string) => <span key={area} className="rounded-lg bg-paper px-3 py-2 text-sm font-bold">{area}</span>)}
          </div>
        </div>
      </section>
      <SectionCard title="Upcoming pickups" bodyClassName="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {pickups.map((pickup: any) => <PickupCard key={pickup._id} pickup={pickup} />)}
        {pickups.length === 0 ? <p className="text-sm font-semibold text-muted">No upcoming pickups.</p> : null}
      </SectionCard>
    </AppShell>
  );
}
