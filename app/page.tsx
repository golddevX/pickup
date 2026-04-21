import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { DiscoveryFilters } from "@/components/DiscoveryFilters";
import { EmptyState } from "@/components/EmptyState";
import { HostCard } from "@/components/HostCard";
import { PageHeader } from "@/components/PageHeader";
import { PickupCard } from "@/components/PickupCard";
import { SectionCard } from "@/components/SectionCard";
import { VenueCard } from "@/components/VenueCard";
import { getDiscoveryData } from "@/lib/platform";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const filters = await searchParams;
  const { pickups, hosts, venues, nearlyFull } = await getDiscoveryData(filters);

  return (
    <AppShell>
      <PageHeader
        eyebrow={t("home.eyebrow")}
        title={t("home.headline")}
        description={t("home.subhead")}
        action={
          <Link className="btn-secondary hidden sm:inline-flex" href="/manager/dashboard">
            {t("common.manager")}
          </Link>
        }
      />

      <DiscoveryFilters hosts={hosts} venues={venues} defaults={filters} />

      <SectionCard title="Featured Hosts" bodyClassName="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hosts.map((host) => <HostCard key={host._id} host={host} />)}
      </SectionCard>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
        <SectionCard title="Upcoming Pickups" bodyClassName="grid gap-4 sm:grid-cols-2">
          {pickups.length === 0 ? (
            <EmptyState icon={CalendarPlus} title={t("home.emptyTitle")} description={t("home.emptyText")} />
          ) : (
            pickups.map((pickup) => <PickupCard key={pickup._id} pickup={pickup} />)
          )}
        </SectionCard>
        <div className="space-y-6">
          <SectionCard title="Nearly Full Pickups" bodyClassName="space-y-4">
            {nearlyFull.length === 0 ? (
              <p className="text-sm font-semibold text-muted">No nearly full pickups yet.</p>
            ) : (
              nearlyFull.map((pickup) => <PickupCard key={pickup._id} pickup={pickup} />)
            )}
          </SectionCard>
          <SectionCard title="Popular Venues" bodyClassName="space-y-4">
            {venues.map((venue) => <VenueCard key={venue._id} venue={venue} />)}
          </SectionCard>
        </div>
      </div>

      {pickups.length === 0 && hosts.length === 0 ? (
        <EmptyState
          icon={CalendarPlus}
          title={t("home.emptyTitle")}
          description={t("home.emptyText")}
          action={
            <Link className="btn-secondary" href="/manager/dashboard">
              {t("common.manager")}
            </Link>
          }
        />
      ) : null}

      <div className="mobile-action">
        <Link className="btn-primary w-full" href="/host/dashboard">
          {t("common.managerArea")}
        </Link>
      </div>
    </AppShell>
  );
}
