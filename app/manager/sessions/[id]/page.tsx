import Link from "next/link";
import { notFound } from "next/navigation";
import { closeSession, requireManager } from "@/lib/actions";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { Venue } from "@/models/Venue";
import { AppShell } from "@/components/AppShell";
import { FeeSummary } from "@/components/FeeSummary";
import { ManagerNav } from "@/components/ManagerNav";
import { PageHeader } from "@/components/PageHeader";
import { PlayerList } from "@/components/PlayerList";
import { SectionCard } from "@/components/SectionCard";
import { SessionForm } from "@/components/SessionForm";
import { StatusBadge } from "@/components/StatusBadge";
import { roundUpToNearestThousand, serializeDoc } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function ManagerSessionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireManager();
  await connectToDatabase();
  const { id } = await params;
  const [sessionRaw, venuesRaw, playersRaw] = await Promise.all([
    Session.findById(id).lean(),
    Venue.find().sort({ name: 1 }).lean(),
    Registration.find({ sessionId: id, status: { $ne: "cancelled" } }).sort({ status: 1, joinedAt: 1 }).lean()
  ]);

  if (!sessionRaw) notFound();

  const session: any = serializeDoc(sessionRaw);
  const venues: any[] = serializeDoc(venuesRaw);
  const players: any[] = serializeDoc(playersRaw);
  const confirmedCount = players.filter((player: any) => player.status === "confirmed").length;
  const amountDue = roundUpToNearestThousand(
    confirmedCount > 0 ? session.courtFee / confirmedCount : 0
  );

  async function lockCurrentSession() {
    "use server";
    await closeSession(id, "closed");
  }

  async function completeCurrentSession() {
    "use server";
    await closeSession(id, "completed");
  }

  return (
    <>
      <ManagerNav />
      <AppShell className="py-8">
        <Link href="/manager/dashboard" className="mb-5 inline-flex text-sm font-bold text-muted transition hover:text-mint">
          {t("common.backToDashboard")}
        </Link>
        <PageHeader
          title={session.title}
          action={
            <div className="flex gap-2">
              <StatusBadge status={session.status} />
              <form action={lockCurrentSession}>
                <button className="btn-secondary" type="submit">
                  {t("manager.lock")}
                </button>
              </form>
              <form action={completeCurrentSession}>
                <button className="btn-primary" type="submit">
                  {t("manager.complete")}
                </button>
              </form>
            </div>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <section className="space-y-5">
            <FeeSummary courtFee={session.courtFee} confirmedCount={confirmedCount} amountDue={amountDue} />
            <SessionForm
              venues={venues}
              session={{
                ...session,
                venueId: String(session.venueId)
              }}
            />
          </section>
          <SectionCard title={t("common.registrations")} bodyClassName="space-y-5">
            <PlayerList players={players} sessionId={id} />
          </SectionCard>
        </div>
      </AppShell>
    </>
  );
}
