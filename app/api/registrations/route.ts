import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { serializeDoc } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await connectToDatabase();
  const { searchParams } = new URL(request.url);
  const pickupId = searchParams.get("pickupId");
  const query = pickupId ? { pickupId } : {};
  const registrations = await Registration.find(query).sort({ joinedAt: 1 }).lean();
  return NextResponse.json({ registrations: serializeDoc(registrations) });
}
