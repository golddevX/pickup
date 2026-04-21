"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/mongodb";
import { syncSessionFinance, promoteFirstWaitingPlayer } from "@/lib/business";
import { HostProfile } from "@/models/HostProfile";
import { Registration } from "@/models/Registration";
import { Session } from "@/models/Session";
import { User } from "@/models/User";
import { Venue } from "@/models/Venue";
import type { SessionStatus, SportType } from "@/types/domain";

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function numberValue(formData: FormData, key: string) {
  return Number(formData.get(key) ?? 0);
}

export async function requireManager() {
  const cookieStore = await cookies();
  if (cookieStore.get("manager_session")?.value !== "true") {
    redirect("/host/login");
  }
}

export async function loginManager(formData: FormData) {
  await connectToDatabase();
  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");
  const user = await User.findOne({ email, role: { $in: ["host", "manager", "admin"] } });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    redirect("/host/login?error=1");
  }

  if (user.role === "manager") {
    user.role = "host";
    await user.save();
  }

  await HostProfile.updateOne(
    { userId: user._id },
    {
      $setOnInsert: {
        userId: user._id,
        displayName: user.name,
        avatar: "",
        bio: "",
        sportTypes: [],
        areas: [],
        favoriteVenueIds: [],
        isVerified: false
      }
    },
    { upsert: true }
  );

  const cookieStore = await cookies();
  cookieStore.set("manager_session", "true", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/"
  });
  cookieStore.set("host_user_id", String(user._id), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/"
  });

  redirect("/host/dashboard");
}

export async function registerHost(formData: FormData) {
  await connectToDatabase();
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");
  const displayName = text(formData, "displayName") || name;
  const bio = text(formData, "bio");
  const areas = text(formData, "areas")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!name || !email || password.length < 6) {
    redirect("/host/register?error=missing");
  }

  const existing = await User.findOne({ email });
  if (existing) {
    redirect("/host/register?error=exists");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: "host"
  });

  await HostProfile.create({
    userId: user._id,
    displayName,
    avatar: "",
    bio,
    sportTypes: [],
    areas,
    favoriteVenueIds: [],
    isVerified: false
  });

  const cookieStore = await cookies();
  cookieStore.set("manager_session", "true", {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/"
  });
  cookieStore.set("host_user_id", String(user._id), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/"
  });

  redirect("/host/dashboard");
}

export async function logoutManager() {
  const cookieStore = await cookies();
  cookieStore.set("manager_session", "", { maxAge: 0, path: "/" });
  cookieStore.set("host_user_id", "", { maxAge: 0, path: "/" });
  redirect("/host/login");
}

export async function registerForSession(sessionId: string, formData: FormData) {
  await connectToDatabase();
  const playerName = text(formData, "playerName");
  const playerPhone = text(formData, "playerPhone");

  if (!playerName || !playerPhone) {
    redirect(`/sessions/${sessionId}?error=missing`);
  }

  const session = await Session.findById(sessionId);
  if (!session || session.status === "closed" || session.status === "completed") {
    redirect(`/sessions/${sessionId}?error=closed`);
  }

  const existing = await Registration.findOne({
    sessionId,
    playerPhone,
    status: { $ne: "cancelled" }
  });
  let registration = existing;

  if (existing) {
    existing.playerName = playerName;
    await existing.save();
  } else {
    const confirmedCount = await Registration.countDocuments({
      sessionId,
      status: "confirmed"
    });

    registration = await Registration.create({
      sessionId,
      playerName,
      playerPhone,
      status: confirmedCount < session.maxPlayers ? "confirmed" : "waiting",
      paymentStatus: "unpaid",
      joinedAt: new Date()
    });
  }

  await syncSessionFinance(sessionId);
  revalidatePath("/");
  revalidatePath(`/sessions/${sessionId}`);
  redirect(`/sessions/${sessionId}?phone=${encodeURIComponent(registration!.playerPhone)}`);
}

export async function cancelRegistration(sessionId: string, formData: FormData) {
  await connectToDatabase();
  const playerPhone = text(formData, "playerPhone");
  const registration = await Registration.findOne({ sessionId, playerPhone });
  const wasConfirmed = registration?.status === "confirmed";

  if (registration) {
    registration.status = "cancelled";
    registration.amountDue = 0;
    await registration.save();
  }

  if (wasConfirmed) {
    await promoteFirstWaitingPlayer(sessionId);
  }

  await syncSessionFinance(sessionId);
  revalidatePath("/");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath(`/manager/sessions/${sessionId}`);
}

export async function saveVenue(formData: FormData) {
  await requireManager();
  await connectToDatabase();
  const id = text(formData, "id");
  const payload = {
    name: text(formData, "name"),
    address: text(formData, "address"),
    sportType: text(formData, "sportType") as SportType,
    defaultPrice: numberValue(formData, "defaultPrice")
  };

  if (id) {
    await Venue.findByIdAndUpdate(id, payload);
  } else {
    await Venue.create(payload);
  }

  revalidatePath("/host/venues");
  redirect("/host/venues");
}

export async function saveSession(formData: FormData) {
  await requireManager();
  await connectToDatabase();
  const id = text(formData, "id");
  const venue = await Venue.findById(text(formData, "venueId"));
  if (!venue) redirect("/manager/sessions/new?error=venue");

  const payload = {
    title: text(formData, "title"),
    sportType: text(formData, "sportType") as SportType,
    date: new Date(text(formData, "date")),
    startTime: text(formData, "startTime"),
    endTime: text(formData, "endTime"),
    venueId: venue._id,
    venueSnapshot: { name: venue.name, address: venue.address },
    maxPlayers: numberValue(formData, "maxPlayers"),
    courtFee: numberValue(formData, "courtFee"),
    status: text(formData, "status") as SessionStatus,
    notes: text(formData, "notes")
  };

  const session = id
    ? await Session.findByIdAndUpdate(id, payload, { new: true })
    : await Session.create(payload);

  await syncSessionFinance(String(session._id));
  revalidatePath("/");
  revalidatePath("/manager/dashboard");
  revalidatePath(`/manager/sessions/${session._id}`);
  redirect(`/manager/sessions/${session._id}`);
}

export async function updatePayment(registrationId: string, sessionId: string, formData: FormData) {
  await requireManager();
  await connectToDatabase();
  await Registration.findByIdAndUpdate(registrationId, {
    paymentStatus: text(formData, "paymentStatus")
  });
  revalidatePath(`/manager/sessions/${sessionId}`);
}

export async function closeSession(sessionId: string, status: SessionStatus) {
  await requireManager();
  await connectToDatabase();
  await Session.findByIdAndUpdate(sessionId, { status });
  revalidatePath("/");
  revalidatePath(`/sessions/${sessionId}`);
  revalidatePath(`/manager/sessions/${sessionId}`);
}
