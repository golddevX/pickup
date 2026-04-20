import { cn } from "@/lib/utils";

export function AppShell({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <main className={cn("container-page pb-24 pt-6 sm:pb-12 sm:pt-10", className)}>
      {children}
    </main>
  );
}
