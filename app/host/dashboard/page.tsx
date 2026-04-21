import Link from "next/link";
import { CalendarDays, CircleDollarSign, CopyPlus, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { ManagerNav } from "@/components/ManagerNav";
import { ManagerSessionTable } from "@/components/ManagerSessionTable";
import { PageHeader } from "@/components/PageHeader";
import { SectionCard } from "@/components/SectionCard";
import { StatCard } from "@/components/StatCard";
import { requireHostProfile } from "@/lib/platform-actions";
import { connectToDatabase } from "@/lib/mongodb";
import { getPickupCounts } from "@/lib/platform";
import { formatMoney, serializeDoc } from "@/lib/utils";
import { Pickup } from "@/models/Pickup";
import { Registration } from "@/models/Registration";

export const dynamic = "force-dynamic";

export default async function HostDashboardPage() {
  const host = await requireHostProfile();
  await connectToDatabase();
  const today = new Date(new Date().toDateString());
  const weekEnd = new Date(today);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const pickupDocs = await Pickup.find({ hostId: host._id, date: { $gte: today } }).sort({ date: 1, startTime: 1 }).lean();
  const pickups = serializeDoc(pickupDocs) as any[];
  const counts = await getPickupCounts(pickups.map((pickup) => String(pickup._id)));
  const pickupIds = pickupDocs.map((pickup: any) => pickup._id);
  const weeklyPickupIds = pickupDocs
    .filter((pickup: any) => new Date(pickup.date) <= weekEnd)
    .map((pickup: any) => pickup._id);
  const [weeklyPlayers, unpaid] = await Promise.all([
    Registration.countDocuments({ pickupId: { $in: weeklyPickupIds }, status: { $in: ["confirmed", "waiting"] } }),
    Registration.aggregate([
      { $match: { pickupId: { $in: pickupIds }, status: "confirmed", paymentStatus: "unpaid" } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$amountDue" } } }
    ])
  ]);
  const rows = pickups.map((pickup) => ({ ...pickup, ...(counts.get(String(pickup._id)) ?? { confirmedCount: 0, waitingCount: 0 }) }));

  return (
    <>
      <ManagerNav />
      <AppShell className="py-8">
        <PageHeader
          eyebrow="Dashboard host"
          title={`Xin chào, ${host.displayName}`}
          action={<Link className="btn-primary" href="/host/pickups/new"><CopyPlus size={16} /> Tạo pickup</Link>}
        />
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Pickup sắp tới" value={pickups.length} icon={CalendarDays} />
          <StatCard label="Người chơi tuần này" value={weeklyPlayers} icon={Users} />
          <StatCard label="Chưa thanh toán" value={unpaid[0]?.count ?? 0} icon={CircleDollarSign} />
          <StatCard label="Tiền chưa thu" value={formatMoney(unpaid[0]?.amount ?? 0)} icon={CircleDollarSign} />
        </section>
        <SectionCard title="Pickup của bạn" bodyClassName="p-0">
          <ManagerSessionTable sessions={rows} />
        </SectionCard>
      </AppShell>
    </>
  );
}
