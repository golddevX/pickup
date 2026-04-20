import type { LucideIcon } from "lucide-react";
import { StatCard } from "@/components/StatCard";

export function DashboardStatCard({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
}) {
  return <StatCard label={label} value={value} icon={Icon} />;
}
