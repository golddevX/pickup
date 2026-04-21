import { redirect } from "next/navigation";

export default async function LegacyManagerSessionPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  redirect(`/host/pickups/${id}`);
}
