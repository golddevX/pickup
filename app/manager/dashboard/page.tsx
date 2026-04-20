import Link from "next/link";
import { CalendarDays, CircleDollarSign, Users, Volleyball } from "lucide-react";
import { requireManager } from "@/lib/actions";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { Venue } from "@/models/Venue";
import { DashboardStatCard } from "@/components/DashboardStatCard";
import { AppShell } from "@/components/AppShell";
import { ManagerNav } from "@/components/ManagerNav";
import { ManagerSessionTable } from "@/components/ManagerSessionTable";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { formatMoney, serializeDoc } from "@/lib/utils";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

async function getDashboardData() {
  await connectToDatabase();
  const today = new Date(new Date().toDateString());
  const [sessions, venueCount, confirmedCount, unpaid] = await Promise.all([
    Session.find({ date: { $gte: today } }).sort({ date: 1, startTime: 1 }).lean(),
    Venue.countDocuments(),
    Registration.countDocuments({ status: "confirmed" }),
    Registration.aggregate([
      { $match: { status: "confirmed", paymentStatus: "unpaid" } },
      { $group: { _id: null, amount: { $sum: "$amountDue" } } }
    ])
  ]);

  const counts = await Registration.aggregate([
    { $match: { status: { $in: ["confirmed", "waiting"] } } },
    { $group: { _id: { sessionId: "$sessionId", status: "$status" }, count: { $sum: 1 } } }
  ]);

  const countMap = new Map<string, { confirmedCount: number; waitingCount: number }>();
  counts.forEach((row) => {
    const key = String(row._id.sessionId);
    const current = countMap.get(key) ?? { confirmedCount: 0, waitingCount: 0 };
    if (row._id.status === "confirmed") current.confirmedCount = row.count;
    if (row._id.status === "waiting") current.waitingCount = row.count;
    countMap.set(key, current);
  });

  return {
    sessions: (serializeDoc(sessions) as any[]).map((session: any) => ({
      ...session,
      ...(countMap.get(String(session._id)) ?? { confirmedCount: 0, waitingCount: 0 })
    })),
    venueCount,
    confirmedCount,
    unpaidAmount: unpaid[0]?.amount ?? 0
  };
}

export default async function ManagerDashboardPage() {
  await requireManager();
  const data = await getDashboardData();

  return (
    <>
      <ManagerNav />
      <AppShell className="py-8">
        <PageHeader
          eyebrow={t("manager.dashboard")}
          title={t("manager.dashboardTitle")}
          action={
            <Link href="/manager/sessions/new" className="btn-primary">
              {t("manager.newSession")}
            </Link>
          }
        />

        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardStatCard label={t("manager.upcomingSessions")} value={data.sessions.length} icon={CalendarDays} />
          <DashboardStatCard label={t("manager.confirmedPlayers")} value={data.confirmedCount} icon={Users} />
          <DashboardStatCard label={t("manager.venues")} value={data.venueCount} icon={Volleyball} />
          <DashboardStatCard label={t("manager.unpaidAmount")} value={formatMoney(data.unpaidAmount)} icon={CircleDollarSign} />
        </section>

        <SectionCard title={t("manager.upcomingSessions")} bodyClassName="p-0">
          <ManagerSessionTable sessions={data.sessions} />
        </SectionCard>
      </AppShell>
    </>
  );
}
