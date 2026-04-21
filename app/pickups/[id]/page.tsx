import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock, MapPin, Share2, Users } from "lucide-react";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { FeeSummary } from "@/components/FeeSummary";
import { PickupRegistrationForm } from "@/components/PickupRegistrationForm";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import { connectToDatabase } from "@/lib/mongodb";
import { getPickupCounts } from "@/lib/platform";
import { formatDate, formatMoney, roundUpToNearestThousand, serializeDoc } from "@/lib/utils";
import { HostProfile } from "@/models/HostProfile";
import { Pickup } from "@/models/Pickup";
import { Registration } from "@/models/Registration";
import { sportLabel, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function PickupDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ phone?: string; error?: string }>;
}) {
  await connectToDatabase();
  const { id } = await params;
  const query = await searchParams;
  const pickup: any = serializeDoc(await Pickup.findById(id).lean());
  if (!pickup) notFound();

  const [host, registrations] = await Promise.all([
    HostProfile.findById(pickup.hostId).lean(),
    Registration.find({ pickupId: id, status: { $ne: "cancelled" } }).sort({ status: 1, joinedAt: 1 }).lean()
  ]);
  const players: any[] = serializeDoc(registrations);
  const confirmed = players.filter((player) => player.status === "confirmed");
  const waiting = players.filter((player) => player.status === "waiting");
  const player = query.phone ? players.find((item) => item.playerPhone === query.phone) : null;
  const amountDue = roundUpToNearestThousand(
    confirmed.length > 0 ? (pickup.courtFee + pickup.extraFee) / confirmed.length : 0
  );
  const progress = Math.min(100, Math.round((confirmed.length / pickup.maxPlayers) * 100));
  const closed = ["closed", "completed", "cancelled"].includes(pickup.status);

  return (
    <AppShell className="max-w-5xl pt-5">
      <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-muted transition hover:text-mint">
        <ArrowLeft size={16} /> Discovery
      </Link>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <article className="surface overflow-hidden">
            <div className="bg-ink p-6 text-white sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-mint">{sportLabel(pickup.sportType)}</p>
                  <h1 className="mt-2 text-4xl font-black leading-tight">{pickup.title}</h1>
                  {host ? (
                    <Link href={`/hosts/${pickup.hostId}`} className="mt-3 inline-flex text-sm font-bold text-white/80 hover:text-white">
                      Hosted by {(host as any).displayName}
                    </Link>
                  ) : null}
                </div>
                <StatusBadge status={pickup.status} />
              </div>
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="surface-muted p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
                    <CalendarDays size={14} /> {t("common.date")}
                  </p>
                  <p className="mt-1 font-black">{formatDate(pickup.date)}</p>
                </div>
                <div className="surface-muted p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
                    <Clock size={14} /> {t("common.time")}
                  </p>
                  <p className="mt-1 font-black">{pickup.startTime} - {pickup.endTime}</p>
                </div>
              </div>
              <Link href={`/venues/${pickup.venueId}`} className="flex gap-3 rounded-lg border border-line bg-white p-4 transition hover:border-mint/40">
                <MapPin className="mt-1 shrink-0 text-coral" size={18} />
                <div>
                  <p className="font-black">{pickup.venueSnapshot.name}</p>
                  <p className="text-sm leading-6 text-muted">{pickup.venueSnapshot.address}</p>
                </div>
              </Link>
              <div className="rounded-lg border border-line bg-paper/75 p-4">
                <div className="flex gap-3">
                  <Users className="mt-1 shrink-0 text-mint" size={18} />
                  <div>
                    <p className="font-black">{confirmed.length}/{pickup.maxPlayers} confirmed</p>
                    <p className="text-sm text-muted">
                      {waiting.length} waiting · {formatMoney(amountDue)} per confirmed player
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-mint" style={{ width: `${progress}%` }} />
                </div>
              </div>
              {pickup.notes ? <p className="rounded-lg bg-paper p-4 text-sm leading-6 text-muted">{pickup.notes}</p> : null}
              <button className="btn-secondary w-full" type="button">
                <Share2 size={16} /> Share pickup link
              </button>
            </div>
          </article>

          <FeeSummary courtFee={pickup.courtFee + pickup.extraFee} confirmedCount={confirmed.length} amountDue={amountDue} />

          <SectionCard title={t("common.players")} bodyClassName="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-black text-mint">{t("status.confirmed")}</p>
              <div className="space-y-2">
                {confirmed.map((item) => <p key={item._id} className="rounded-lg bg-paper p-3 text-sm font-bold">{item.playerName}</p>)}
                {confirmed.length === 0 ? <p className="text-sm text-muted">{t("sessionDetail.firstPlayer")}</p> : null}
              </div>
            </div>
            <div>
              <p className="mb-3 text-sm font-black text-gold">{t("status.waiting")}</p>
              <div className="space-y-2">
                {waiting.map((item) => <p key={item._id} className="rounded-lg bg-paper p-3 text-sm font-bold">{item.playerName}</p>)}
                {waiting.length === 0 ? <p className="text-sm text-muted">No waiting players.</p> : null}
              </div>
            </div>
          </SectionCard>
        </div>

        <aside className="lg:sticky lg:top-5 lg:self-start">
          {query.error ? (
            <div className="mb-4 rounded-lg border border-coral/20 bg-coral/10 p-4 text-sm font-bold text-coral">
              {t("sessionDetail.registerError")}
            </div>
          ) : null}
          <PickupRegistrationForm pickupId={id} player={player} disabled={closed} />
        </aside>
      </section>
    </AppShell>
  );
}
