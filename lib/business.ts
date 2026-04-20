import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { roundUpToNearestThousand } from "@/lib/utils";

export async function syncSessionFinance(sessionId: string) {
  const session = await Session.findById(sessionId);
  if (!session) return null;

  const confirmedCount = await Registration.countDocuments({
    sessionId,
    status: "confirmed"
  });

  const amountDue = roundUpToNearestThousand(
    confirmedCount > 0 ? session.courtFee / confirmedCount : 0
  );

  await Registration.updateMany(
    { sessionId, status: "confirmed" },
    { $set: { amountDue } }
  );

  await Registration.updateMany(
    { sessionId, status: { $ne: "confirmed" } },
    { $set: { amountDue: 0 } }
  );

  if (session.status !== "closed" && session.status !== "completed") {
    session.status = confirmedCount >= session.maxPlayers ? "full" : "open";
    await session.save();
  }

  return { confirmedCount, amountDue, status: session.status };
}

export async function promoteFirstWaitingPlayer(sessionId: string) {
  const waiting = await Registration.findOne({
    sessionId,
    status: "waiting"
  }).sort({ joinedAt: 1 });

  if (waiting) {
    waiting.status = "confirmed";
    await waiting.save();
  }

  return waiting;
}
