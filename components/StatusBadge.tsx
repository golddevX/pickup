import type { SessionStatus } from "@/types/domain";
import { cn } from "@/lib/utils";
import { statusLabel } from "@/lib/i18n";

const styles: Record<SessionStatus | "confirmed" | "waiting" | "cancelled" | "attended" | "absent" | "paid" | "unpaid" | "waived", string> = {
  open: "bg-mint/10 text-mint border-mint/20",
  full: "bg-gold/15 text-gold border-gold/25",
  closed: "bg-coral/10 text-coral border-coral/20",
  completed: "bg-ink/10 text-ink border-ink/15",
  confirmed: "bg-mint/10 text-mint border-mint/20",
  waiting: "bg-gold/15 text-gold border-gold/25",
  cancelled: "bg-coral/10 text-coral border-coral/20",
  attended: "bg-mint/10 text-mint border-mint/20",
  absent: "bg-coral/10 text-coral border-coral/20",
  paid: "bg-mint/10 text-mint border-mint/20",
  unpaid: "bg-coral/10 text-coral border-coral/20",
  waived: "bg-ink/10 text-ink border-ink/15"
};

export function StatusBadge({ status, className }: { status: keyof typeof styles; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-black shadow-sm",
        styles[status],
        className
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
