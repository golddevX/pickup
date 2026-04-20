import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Venue } from "@/models/Venue";
import { serializeDoc } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectToDatabase();
  const venues = await Venue.find().sort({ name: 1 }).lean();
  return NextResponse.json({ venues: serializeDoc(venues) });
}
