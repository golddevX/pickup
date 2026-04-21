import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { HostProfile } from "@/models/HostProfile";
import { serializeDoc } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectToDatabase();
  const hosts = await HostProfile.find().sort({ isVerified: -1, displayName: 1 }).lean();
  return NextResponse.json({ hosts: serializeDoc(hosts) });
}
