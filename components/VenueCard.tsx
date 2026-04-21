import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { formatMoney } from "@/lib/utils";
import { sportLabel } from "@/lib/i18n";

export function VenueCard({ venue }: { venue: any }) {
  return (
    <Link href={`/venues/${venue._id}`} className="group block">
      <article className="surface h-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-soft">
        <div className="relative h-28 bg-ink">
          {venue.images?.[0] ? (
            <Image src={venue.images[0]} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover opacity-90" />
          ) : null}
        </div>
        <div className="p-5">
          <h3 className="text-xl font-black">{venue.name}</h3>
          <p className="mt-2 flex gap-2 text-sm text-muted">
            <MapPin size={16} className="mt-0.5 shrink-0 text-coral" />
            {venue.address}
          </p>
          <div className="mt-4 flex items-center justify-between gap-3 text-sm">
            <span className="font-bold text-muted">{venue.area}</span>
            <span className="font-black text-mint">{formatMoney(venue.defaultPrice)}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {(venue.sportTypes?.length ? venue.sportTypes : [venue.sportType]).map((sport: string) => (
              <span key={sport} className="rounded-lg bg-paper px-2.5 py-1 text-xs font-bold text-muted">
                {sportLabel(sport)}
              </span>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}
