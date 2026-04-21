import Link from "next/link";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { formatDate, formatMoney } from "@/lib/utils";
import { sportLabel, t } from "@/lib/i18n";
import type { SessionStatus } from "@/types/domain";

export type PickupCardData = {
  _id: string;
  title: string;
  sportType: string;
  date: string | Date;
  startTime: string;
  endTime: string;
  venueSnapshot: { name: string; address: string };
  maxPlayers: number;
  courtFee: number;
  extraFee?: number;
  status: SessionStatus;
  confirmedCount: number;
  waitingCount?: number;
  amountDue?: number;
};

export function PickupCard({ pickup }: { pickup: PickupCardData }) {
  const slotsLeft = Math.max(0, pickup.maxPlayers - pickup.confirmedCount);
  const progress = Math.min(100, Math.round((pickup.confirmedCount / pickup.maxPlayers) * 100));
  const estimated = pickup.amountDue ?? ((pickup.courtFee + (pickup.extraFee ?? 0)) / Math.max(1, pickup.confirmedCount || pickup.maxPlayers));

  return (
    <Link href={`/pickups/${pickup._id}`} className="group block">
      <article className="surface h-full p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-black text-mint">{sportLabel(pickup.sportType)}</p>
            <h3 className="mt-2 text-2xl font-black leading-tight">{pickup.title}</h3>
          </div>
          <StatusBadge status={pickup.status} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="surface-muted p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
              <CalendarDays size={14} /> {t("common.date")}
            </p>
            <p className="mt-1 font-black">{formatDate(pickup.date)}</p>
          </div>
          <div className="surface-muted p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
              <Clock size={14} /> {t("common.time")}
            </p>
            <p className="mt-1 font-black">
              {pickup.startTime} - {pickup.endTime}
            </p>
          </div>
        </div>

        <div className="mt-4 flex gap-2 text-sm">
          <MapPin size={17} className="mt-0.5 shrink-0 text-coral" />
          <div>
            <p className="font-black">{pickup.venueSnapshot.name}</p>
            <p className="line-clamp-2 text-muted">{pickup.venueSnapshot.address}</p>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-line bg-paper/75 p-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-black">
              <Users size={16} className="text-mint" />
              {pickup.confirmedCount}/{pickup.maxPlayers}
            </span>
            <span className="font-black text-mint">{formatMoney(estimated)}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-mint transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-2 text-xs font-bold text-muted">{slotsLeft} slots left</p>
        </div>
      </article>
    </Link>
  );
}
