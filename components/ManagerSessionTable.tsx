import Link from "next/link";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { sportLabel, t } from "@/lib/i18n";
import type { SessionStatus } from "@/types/domain";

type Row = {
  _id: string;
  title: string;
  sportType: string;
  date: string | Date;
  startTime: string;
  venueSnapshot: { name: string };
  maxPlayers: number;
  courtFee: number;
  status: SessionStatus;
  confirmedCount: number;
  waitingCount: number;
};

export function ManagerSessionTable({ sessions }: { sessions: Row[] }) {
  if (sessions.length === 0) {
    return <div className="p-8 text-center text-sm font-semibold text-muted">{t("manager.noSessions")}</div>;
  }

  return (
    <div className="overflow-hidden">
      <div className="hidden grid-cols-[1.5fr_1fr_1fr_1fr_auto] gap-4 border-b border-line bg-paper/80 px-5 py-3 text-xs font-black uppercase text-muted md:grid">
        <span>{t("manager.tableSession")}</span>
        <span>{t("manager.tableDate")}</span>
        <span>{t("manager.tablePlayers")}</span>
        <span>{t("manager.tableFee")}</span>
        <span>{t("common.status")}</span>
      </div>
      <div className="divide-y divide-line">
        {sessions.map((session) => (
          <Link
            key={session._id}
            href={`/manager/sessions/${session._id}`}
            className="grid gap-3 px-5 py-4 transition duration-200 hover:bg-paper/80 md:grid-cols-[1.5fr_1fr_1fr_1fr_auto] md:items-center"
          >
            <div>
              <p className="font-black">{session.title}</p>
              <p className="text-sm text-muted">
                {sportLabel(session.sportType)} · {session.venueSnapshot.name}
              </p>
            </div>
            <p className="text-sm font-semibold text-muted">
              {formatDate(session.date)} · {session.startTime}
            </p>
            <p className="text-sm font-black">
              {session.confirmedCount}/{session.maxPlayers}
              {session.waitingCount > 0 ? (
                <span className="text-gold">
                  {" "}
                  +{session.waitingCount} {t("manager.waitingSuffix")}
                </span>
              ) : null}
            </p>
            <p className="text-sm font-black">{formatMoney(session.courtFee)}</p>
            <StatusBadge status={session.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
