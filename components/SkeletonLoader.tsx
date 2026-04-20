import { cn } from "@/lib/utils";

export function SkeletonLoader({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-line/70", className)} />;
}
