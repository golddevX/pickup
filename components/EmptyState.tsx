import type { LucideIcon } from "lucide-react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface flex min-h-72 flex-col items-center justify-center p-8 text-center">
      <div className="rounded-lg border border-mint/15 bg-mint/10 p-4 text-mint">
        <Icon size={34} />
      </div>
      <h2 className="mt-5 text-2xl font-black text-ink">{title}</h2>
      {description ? <p className="mt-2 max-w-md text-sm leading-6 text-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
