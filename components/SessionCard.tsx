import Link from "next/link";
import Image from "next/image";
import { CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { formatDate, formatMoney } from "@/lib/utils";
import { StatusBadge } from "@/components/StatusBadge";
import { sportLabel, t } from "@/lib/i18n";
import type { SessionStatus } from "@/types/domain";

type SessionCardProps = {
  session: {
    _id: string;
    title: string;
    sportType: string;
    date: string | Date;
    startTime: string;
    endTime: string;
    venueSnapshot: { name: string; address: string };
    maxPlayers: number;
    courtFee: number;
    status: SessionStatus;
  };
  confirmedCount: number;
};

const sportImages: Record<string, string> = {
  Badminton: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80",
  Football: "https://images.unsplash.com/photo-1551958219-acbc608c6377?auto=format&fit=crop&w=900&q=80",
  Basketball: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80",
  Tennis: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=900&q=80",
  Pickleball: "https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=900&q=80",
  Volleyball: "https://images.unsplash.com/photo-1592656094267-764a45160876?auto=format&fit=crop&w=900&q=80"
};

export function SessionCard({ session, confirmedCount }: SessionCardProps) {
  const estimatedFee = confirmedCount > 0 ? session.courtFee / confirmedCount : session.courtFee / session.maxPlayers;
  const capacity = Math.min(100, Math.round((confirmedCount / session.maxPlayers) * 100));

  return (
    <Link href={`/sessions/${session._id}`} className="group block">
      <article className="surface overflow-hidden transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lift">
        <div className="relative h-44 overflow-hidden">
          <Image
            src={sportImages[session.sportType] ?? sportImages.Badminton}
            alt=""
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute left-4 top-4">
            <StatusBadge status={session.status} />
          </div>
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <p className="text-sm font-medium opacity-90">{sportLabel(session.sportType)}</p>
            <h2 className="mt-1 text-2xl font-black leading-tight">{session.title}</h2>
          </div>
        </div>
        <div className="space-y-5 p-5">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="surface-muted p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
                <CalendarDays size={14} /> {t("common.date")}
              </p>
              <p className="mt-1 font-black">{formatDate(session.date)}</p>
            </div>
            <div className="surface-muted p-3">
              <p className="flex items-center gap-1.5 text-xs font-bold text-muted">
                <Clock size={14} /> {t("common.time")}
              </p>
              <p className="mt-1 font-black">
                {session.startTime} - {session.endTime}
              </p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-2 font-semibold">
              <MapPin size={16} className="text-coral" />
              {session.venueSnapshot.name}
            </p>
            <p className="pl-6 text-muted">{session.venueSnapshot.address}</p>
          </div>
          <div className="space-y-3 rounded-lg border border-line bg-paper/70 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-black">
                <Users size={16} className="text-mint" />
                {confirmedCount}/{session.maxPlayers}
              </span>
              <span className="font-black text-ink">
                {formatMoney(estimatedFee)} {t("sessionCard.estimated")}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-mint transition-all duration-500" style={{ width: `${capacity}%` }} />
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
