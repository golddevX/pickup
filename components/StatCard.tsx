import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return (
    <div className="surface p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold text-muted">{label}</p>
        <div className="rounded-lg border border-mint/15 bg-mint/10 p-2 text-mint">
          <Icon size={18} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-black">{value}</p>
    </div>
  );
}
