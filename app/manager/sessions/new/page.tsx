import Link from "next/link";
import { requireManager } from "@/lib/actions";
import { connectToDatabase } from "@/lib/mongodb";
import { Venue } from "@/models/Venue";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { ManagerNav } from "@/components/ManagerNav";
import { PageHeader } from "@/components/PageHeader";
import { SessionForm } from "@/components/SessionForm";
import { serializeDoc } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NewSessionPage() {
  await requireManager();
  await connectToDatabase();
  const venues: any[] = serializeDoc(await Venue.find().sort({ name: 1 }).lean());

  return (
    <>
      <ManagerNav />
      <AppShell className="max-w-3xl py-8">
        <div className="mb-5">
          <Link href="/manager/dashboard" className="text-sm font-bold text-muted transition hover:text-mint">
            {t("common.backToDashboard")}
          </Link>
        </div>
        <PageHeader title={t("manager.newSession")} />
        {venues.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title={t("manager.addVenueFirst")}
            action={
              <Link className="btn-primary" href="/manager/venues">
                {t("manager.manageVenues")}
              </Link>
            }
          />
        ) : (
          <SessionForm venues={venues} />
        )}
      </AppShell>
    </>
  );
}
