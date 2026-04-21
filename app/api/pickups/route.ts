import { NextResponse } from "next/server";
import { getDiscoveryData } from "@/lib/platform";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await getDiscoveryData({
    sport: searchParams.get("sport") || undefined,
    area: searchParams.get("area") || undefined,
    host: searchParams.get("host") || undefined,
    venue: searchParams.get("venue") || undefined,
    availability: searchParams.get("availability") || undefined,
    date: searchParams.get("date") || undefined
  });
  return NextResponse.json(data);
}
