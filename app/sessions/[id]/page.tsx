import Link from "next/link";
import { ArrowLeft, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { AppShell } from "@/components/AppShell";
import { FeeSummary } from "@/components/FeeSummary";
import { RegistrationForm } from "@/components/RegistrationForm";
import { SectionCard } from "@/components/SectionCard";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate, formatMoney, roundUpToNearestThousand, serializeDoc } from "@/lib/utils";
import { sportLabel, t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function SessionDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ phone?: string; error?: string }>;
}) {
  await connectToDatabase();
  const { id } = await params;
  const query = await searchParams;
  const session: any = serializeDoc(await Session.findById(id).lean());

  if (!session) notFound();

  const registrations: any[] = serializeDoc(
    await Registration.find({ sessionId: id, status: { $ne: "cancelled" } }).sort({ status: 1, joinedAt: 1 }).lean()
  );
  const confirmed = registrations.filter((item: any) => item.status === "confirmed");
  const waiting = registrations.filter((item: any) => item.status === "waiting");
  const player = query.phone
    ? registrations.find((item: any) => item.playerPhone === query.phone)
    : null;
  const amountDue = roundUpToNearestThousand(
    confirmed.length > 0 ? session.courtFee / confirmed.length : 0
  );
  const closed = session.status === "closed" || session.status === "completed";
  const capacity = Math.min(100, Math.round((confirmed.length / session.maxPlayers) * 100));

  return (
    <AppShell className="max-w-5xl pt-5">
      <Link href="/" className="mb-5 inline-flex items-center gap-2 text-sm font-bold text-muted transition hover:text-mint">
        <ArrowLeft size={16} /> {t("sessionDetail.sessions")}
      </Link>

      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <article className="surface overflow-hidden">
            <div className="bg-ink p-6 text-white sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-mint">{sportLabel(session.sportType)}</p>
                  <h1 className="mt-2 text-4xl font-black leading-tight">{session.title}</h1>
                </div>
                <StatusBadge status={session.status} />
              </div>
            </div>
            <div className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-2 gap-3">
                <div className="surface-muted p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
                    <CalendarDays size={14} /> {t("common.date")}
                  </p>
                  <p className="mt-1 font-black">{formatDate(session.date)}</p>
                </div>
                <div className="surface-muted p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
                    <Clock size={14} /> {t("common.time")}
                  </p>
                  <p className="mt-1 font-black">
                    {session.startTime} - {session.endTime}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 rounded-lg border border-line bg-white p-4">
                <MapPin className="mt-1 shrink-0 text-coral" size={18} />
                <div>
                  <p className="font-black">{session.venueSnapshot.name}</p>
                  <p className="text-sm leading-6 text-muted">{session.venueSnapshot.address}</p>
                </div>
              </div>
              <div className="rounded-lg border border-line bg-paper/75 p-4">
                <div className="flex gap-3">
                  <Users className="mt-1 shrink-0 text-mint" size={18} />
                  <div>
                    <p className="font-black">
                      {confirmed.length}/{session.maxPlayers} {t("sessionDetail.confirmedCount")}
                    </p>
                    <p className="text-sm text-muted">
                      {waiting.length} {t("sessionDetail.waitingCount")} · {formatMoney(amountDue)} {t("sessionDetail.dueWhenConfirmed")}
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
                  <div className="h-full rounded-full bg-mint" style={{ width: `${capacity}%` }} />
                </div>
              </div>
              {session.notes ? <p className="rounded-lg bg-paper p-4 text-sm leading-6 text-muted">{session.notes}</p> : null}
            </div>
          </article>

          <FeeSummary courtFee={session.courtFee} confirmedCount={confirmed.length} amountDue={amountDue} />

          <SectionCard title={t("common.players")} bodyClassName="space-y-3">
            {[...confirmed, ...waiting].map((item: any) => (
              <div key={item._id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-paper/75 p-3">
                <div>
                  <p className="font-black">{item.playerName}</p>
                  <p className="text-sm text-muted">
                    {item.status === "confirmed" ? t("sessionDetail.confirmed") : t("sessionDetail.waitingList")}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
            {registrations.length === 0 ? <p className="text-sm text-muted">{t("sessionDetail.firstPlayer")}</p> : null}
          </SectionCard>
        </div>

        <aside className="lg:sticky lg:top-5 lg:self-start">
          {query.error ? (
            <div className="mb-4 rounded-lg border border-coral/20 bg-coral/10 p-4 text-sm font-bold text-coral">
              {t("sessionDetail.registerError")}
            </div>
          ) : null}
          <RegistrationForm sessionId={id} player={player} disabled={closed} />
        </aside>
      </section>
    </AppShell>
  );
}
