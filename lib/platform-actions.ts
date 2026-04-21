"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/mongodb";
import { promoteFirstWaitingPickupPlayer, syncPickupFinance } from "@/lib/business";
import { HostProfile } from "@/models/HostProfile";
import { Pickup } from "@/models/Pickup";
import { Registration } from "@/models/Registration";
import { User } from "@/models/User";
import { Venue } from "@/models/Venue";
import { Follow } from "@/models/Follow";
import type { SessionStatus, SportType } from "@/types/domain";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function numberValue(formData: FormData, key: string) {
  return Number(formData.get(key) ?? 0);
}

function boolValue(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

export async function requireHostProfile() {
  const cookieStore = await cookies();
  if (cookieStore.get("manager_session")?.value !== "true") redirect("/host/login");
  const userId = cookieStore.get("host_user_id")?.value;
  await connectToDatabase();
  let host = userId ? await HostProfile.findOne({ userId }) : null;
  if (!host) {
    const user = userId
      ? await User.findById(userId)
      : await User.findOne({ role: { $in: ["host", "manager", "admin"] } }).sort({ createdAt: 1 });
    if (!user) redirect("/host/login");
    host = await HostProfile.create({
      userId: user._id,
      displayName: user.name,
      avatar: "",
      bio: "",
      sportTypes: ["Badminton"],
      areas: [],
      favoriteVenueIds: [],
      isVerified: false
    });
  }
  return host;
}

export async function registerForPickup(pickupId: string, formData: FormData) {
  await connectToDatabase();
  const playerName = text(formData, "playerName");
  const playerPhone = text(formData, "playerPhone");
  if (!playerName || !playerPhone) redirect(`/pickups/${pickupId}?error=missing`);

  const pickup = await Pickup.findById(pickupId);
  if (!pickup || ["closed", "completed", "cancelled"].includes(pickup.status)) {
    redirect(`/pickups/${pickupId}?error=closed`);
  }

  const existing = await Registration.findOne({ pickupId, playerPhone, status: { $ne: "cancelled" } });
  let registration = existing;
  if (existing) {
    existing.playerName = playerName;
    await existing.save();
  } else {
    const confirmedCount = await Registration.countDocuments({ pickupId, status: "confirmed" });
    const canConfirm = confirmedCount < pickup.maxPlayers;
    if (!canConfirm && !pickup.allowWaitingList) redirect(`/pickups/${pickupId}?error=full`);
    registration = await Registration.create({
      pickupId,
      playerName,
      playerPhone,
      status: canConfirm ? "confirmed" : "waiting",
      paymentStatus: "unpaid",
      paymentMethod: "cash",
      joinedAt: new Date()
    });
  }

  await syncPickupFinance(pickupId);
  revalidatePath("/");
  revalidatePath(`/pickups/${pickupId}`);
  redirect(`/pickups/${pickupId}?phone=${encodeURIComponent(registration!.playerPhone)}`);
}

export async function cancelPickupRegistration(pickupId: string, formData: FormData) {
  await connectToDatabase();
  const playerPhone = text(formData, "playerPhone");
  const registration = await Registration.findOne({ pickupId, playerPhone });
  const wasConfirmed = registration?.status === "confirmed";
  if (registration) {
    registration.status = "cancelled";
    registration.amountDue = 0;
    await registration.save();
  }
  if (wasConfirmed) await promoteFirstWaitingPickupPlayer(pickupId);
  await syncPickupFinance(pickupId);
  revalidatePath(`/pickups/${pickupId}`);
  revalidatePath(`/host/pickups/${pickupId}`);
}

export async function savePickup(formData: FormData) {
  const host = await requireHostProfile();
  const id = text(formData, "id");
  const venue = await Venue.findById(text(formData, "venueId"));
  if (!venue) redirect("/host/pickups/new?error=venue");
  const dateText = text(formData, "date");
  const payload = {
    title: text(formData, "title"),
    hostId: host._id,
    sportType: text(formData, "sportType") as SportType,
    venueId: venue._id,
    venueSnapshot: { name: venue.name, address: venue.address },
    date: new Date(dateText),
    startTime: text(formData, "startTime"),
    endTime: text(formData, "endTime"),
    registrationDeadline: dateText ? new Date(`${dateText}T${text(formData, "registrationDeadline") || "18:00"}`) : undefined,
    maxPlayers: numberValue(formData, "maxPlayers"),
    minPlayers: numberValue(formData, "minPlayers"),
    courtFee: numberValue(formData, "courtFee"),
    extraFee: numberValue(formData, "extraFee"),
    pricingRule: "split_evenly",
    roundingRule: "ceil_1000",
    allowWaitingList: boolValue(formData, "allowWaitingList"),
    status: text(formData, "status") as SessionStatus,
    notes: text(formData, "notes")
  };
  const pickup = id
    ? await Pickup.findByIdAndUpdate(id, payload, { new: true })
    : await Pickup.create(payload);
  await syncPickupFinance(String(pickup._id));
  revalidatePath("/");
  revalidatePath("/host/dashboard");
  redirect(`/host/pickups/${pickup._id}`);
}

export async function duplicatePickup(pickupId: string) {
  await requireHostProfile();
  const pickup: any = await Pickup.findById(pickupId).lean();
  if (!pickup) redirect("/host/dashboard");
  const nextDate = new Date(pickup.date);
  nextDate.setDate(nextDate.getDate() + 7);
  const copy = await Pickup.create({
    ...pickup,
    _id: undefined,
    title: `${pickup.title} (copy)`,
    date: nextDate,
    status: "open",
    createdAt: undefined,
    updatedAt: undefined
  });
  redirect(`/host/pickups/${copy._id}`);
}

export async function updatePickupPayment(registrationId: string, pickupId: string, formData: FormData) {
  await requireHostProfile();
  await Registration.findByIdAndUpdate(registrationId, {
    paymentStatus: text(formData, "paymentStatus"),
    paymentMethod: text(formData, "paymentMethod") || "cash"
  });
  revalidatePath(`/host/pickups/${pickupId}`);
}

export async function updatePickupStatus(pickupId: string, status: SessionStatus) {
  await requireHostProfile();
  await Pickup.findByIdAndUpdate(pickupId, { status });
  revalidatePath(`/pickups/${pickupId}`);
  revalidatePath(`/host/pickups/${pickupId}`);
}

export async function followHost(hostId: string) {
  await connectToDatabase();
  let player = await User.findOne({ role: "player" }).sort({ createdAt: 1 });
  if (!player) {
    player = await User.create({
      name: "Player",
      email: `player-${Date.now()}@pickup.local`,
      passwordHash: "not-used",
      role: "player"
    });
  }
  await Follow.updateOne({ userId: player._id, hostId }, { $setOnInsert: { userId: player._id, hostId } }, { upsert: true });
  revalidatePath(`/hosts/${hostId}`);
}
