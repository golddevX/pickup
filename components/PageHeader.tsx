import { cn } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  className
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-7 flex flex-col justify-between gap-4 sm:mb-9 sm:flex-row sm:items-end", className)}>
      <div className="max-w-3xl">
        {eyebrow ? <p className="text-sm font-black uppercase text-mint">{eyebrow}</p> : null}
        <h1 className="mt-2 text-4xl font-black leading-tight text-ink sm:text-5xl">{title}</h1>
        {description ? <p className="mt-4 max-w-2xl text-base leading-7 text-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </header>
  );
}
