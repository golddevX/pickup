import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Follow } from "@/models/Follow";
import { serializeDoc } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await connectToDatabase();
  const { searchParams } = new URL(request.url);
  const hostId = searchParams.get("hostId");
  const query = hostId ? { hostId } : {};
  const follows = await Follow.find(query).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ follows: serializeDoc(follows) });
}
