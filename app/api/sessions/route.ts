import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { serializeDoc } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  await connectToDatabase();
  const sessions = await Session.find({ date: { $gte: new Date(new Date().toDateString()) } })
    .sort({ date: 1, startTime: 1 })
    .lean();
  const counts = await Registration.aggregate([
    { $match: { status: { $in: ["confirmed", "waiting"] } } },
    { $group: { _id: { sessionId: "$sessionId", status: "$status" }, count: { $sum: 1 } } }
  ]);

  return NextResponse.json({ sessions: serializeDoc(sessions), counts });
}
