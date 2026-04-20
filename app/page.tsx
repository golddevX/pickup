import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { SessionCard } from "@/components/SessionCard";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { serializeDoc } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

async function getUpcomingSessions() {
  await connectToDatabase();
  const today = new Date(new Date().toDateString());
  const sessions = await Session.find({ date: { $gte: today }, status: { $ne: "completed" } })
    .sort({ date: 1, startTime: 1 })
    .lean();
  const counts = await Registration.aggregate([
    { $match: { status: { $in: ["confirmed", "waiting"] } } },
    { $group: { _id: { sessionId: "$sessionId", status: "$status" }, count: { $sum: 1 } } }
  ]);

  const countMap = new Map<string, number>();
  counts.forEach((row) => {
    if (row._id.status === "confirmed") countMap.set(String(row._id.sessionId), row.count);
  });

  return serializeDoc(sessions).map((session: any) => ({
    ...session,
    confirmedCount: countMap.get(String(session._id)) ?? 0
  }));
}

export default async function HomePage() {
  const sessions = await getUpcomingSessions();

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

      {sessions.length === 0 ? (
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
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sessions.map((session: any) => (
            <SessionCard key={session._id} session={session} confirmedCount={session.confirmedCount} />
          ))}
        </section>
      )}

      <div className="mobile-action">
        <Link className="btn-primary w-full" href="/manager/dashboard">
          {t("common.managerArea")}
        </Link>
      </div>
    </AppShell>
  );
}
