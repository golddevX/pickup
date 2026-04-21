import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { sportLabel } from "@/lib/i18n";

export function HostCard({ host }: { host: any }) {
  return (
    <Link href={`/hosts/${host._id}`} className="group block">
      <article className="surface h-full p-5 transition duration-300 hover:-translate-y-1 hover:shadow-soft">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-ink text-lg font-black text-white">
            {host.displayName?.slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-black">{host.displayName}</h3>
              {host.isVerified ? <ShieldCheck size={16} className="text-mint" /> : null}
            </div>
            <p className="mt-1 text-sm text-muted">{host.areas?.join(", ")}</p>
          </div>
        </div>
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted">{host.bio}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {(host.sportTypes ?? []).map((sport: string) => (
            <span key={sport} className="rounded-lg border border-line bg-paper px-3 py-1 text-xs font-bold text-muted">
              {sportLabel(sport)}
            </span>
          ))}
        </div>
      </article>
    </Link>
  );
}
