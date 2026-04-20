import { requireManager } from "@/lib/actions";
import { connectToDatabase } from "@/lib/mongodb";
import { Venue } from "@/models/Venue";
import { AppShell } from "@/components/AppShell";
import { ManagerNav } from "@/components/ManagerNav";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { VenueForm } from "@/components/VenueForm";
import { formatMoney, serializeDoc } from "@/lib/utils";
import { sportLabel, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ManagerVenuesPage() {
  await requireManager();
  await connectToDatabase();
  const venues = serializeDoc(await Venue.find().sort({ name: 1 }).lean());

  return (
    <>
      <ManagerNav />
      <AppShell className="py-8">
        <PageHeader eyebrow={t("manager.venues")} title={t("manager.manageVenues")} />
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionCard title={t("manager.addVenue")} bodyClassName="p-0">
            <VenueForm embedded />
          </SectionCard>
          <SectionCard title={t("manager.savedVenues")} bodyClassName="space-y-4">
            <div className="space-y-4">
              {venues.map((venue: any) => (
                <div key={venue._id} className="rounded-lg border border-line bg-paper/65 p-4">
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-black">{venue.name}</p>
                      <p className="text-sm text-muted">{venue.address}</p>
                    </div>
                    <p className="rounded-full bg-paper px-3 py-1 text-xs font-bold">{sportLabel(venue.sportType)}</p>
                  </div>
                  <p className="mb-4 text-sm font-semibold text-muted">
                    {t("common.defaultPrice")}: {formatMoney(venue.defaultPrice)}
                  </p>
                  <VenueForm venue={venue} embedded />
                </div>
              ))}
              {venues.length === 0 ? <div className="surface p-6 text-center text-sm text-muted">{t("manager.noVenues")}</div> : null}
            </div>
          </SectionCard>
        </div>
      </AppShell>
    </>
  );
}
