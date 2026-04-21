import { connectToDatabase } from "@/lib/mongodb";
import { roundUpToNearestThousand, serializeDoc } from "@/lib/utils";
import { Follow } from "@/models/Follow";
import { HostProfile } from "@/models/HostProfile";
import { Pickup } from "@/models/Pickup";
import { Registration } from "@/models/Registration";
import { Venue } from "@/models/Venue";
import mongoose from "mongoose";

export type PickupFilters = {
  sport?: string;
  area?: string;
  host?: string;
  venue?: string;
  availability?: string;
  date?: string;
};

export async function getPickupCounts(pickupIds?: string[]) {
  const match: Record<string, unknown> = { status: { $in: ["confirmed", "waiting"] } };
  if (pickupIds?.length) {
    match.pickupId = {
      $in: pickupIds
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
        .map((id) => new mongoose.Types.ObjectId(id))
    };
  }

  const rows = await Registration.aggregate([
    { $match: match },
    { $group: { _id: { pickupId: "$pickupId", status: "$status" }, count: { $sum: 1 } } }
  ]);

  const map = new Map<string, { confirmedCount: number; waitingCount: number }>();
  rows.forEach((row) => {
    if (!row._id.pickupId) return;
    const key = String(row._id.pickupId);
    const current = map.get(key) ?? { confirmedCount: 0, waitingCount: 0 };
    if (row._id.status === "confirmed") current.confirmedCount = row.count;
    if (row._id.status === "waiting") current.waitingCount = row.count;
    map.set(key, current);
  });

  return map;
}

export async function getDiscoveryData(filters: PickupFilters = {}) {
  await connectToDatabase();
  const today = new Date(new Date().toDateString());
  const query: Record<string, unknown> = {
    date: { $gte: today },
    status: { $in: ["open", "full"] }
  };

  if (filters.sport) query.sportType = filters.sport;
  if (filters.host) query.hostId = filters.host;
  if (filters.venue) query.venueId = filters.venue;
  if (filters.date) query.date = new Date(filters.date);

  const [pickupsRaw, hostsRaw, venuesRaw, allVenuesRaw] = await Promise.all([
    Pickup.find(query).sort({ date: 1, startTime: 1 }).limit(40).lean(),
    HostProfile.find().sort({ isVerified: -1, displayName: 1 }).limit(8).lean(),
    Venue.find(filters.area ? { area: filters.area } : {}).sort({ name: 1 }).limit(8).lean(),
    Venue.find().sort({ name: 1 }).lean()
  ]);

  let pickups = serializeDoc(pickupsRaw) as any[];
  const hosts = serializeDoc(hostsRaw) as any[];
  const venues = serializeDoc(venuesRaw) as any[];
  const allVenues = serializeDoc(allVenuesRaw) as any[];
  const counts = await getPickupCounts(pickups.map((pickup) => String(pickup._id)));

  pickups = pickups.map((pickup) => {
    const count = counts.get(String(pickup._id)) ?? { confirmedCount: 0, waitingCount: 0 };
    const amountDue = roundUpToNearestThousand(
      count.confirmedCount > 0 ? (pickup.courtFee + pickup.extraFee) / count.confirmedCount : (pickup.courtFee + pickup.extraFee) / pickup.maxPlayers
    );
    return { ...pickup, ...count, amountDue };
  });

  if (filters.availability === "available") {
    pickups = pickups.filter((pickup) => pickup.confirmedCount < pickup.maxPlayers);
  }
  if (filters.area) {
    const venueIds = new Set(venues.map((venue) => String(venue._id)));
    pickups = pickups.filter((pickup) => venueIds.has(String(pickup.venueId)));
  }

  const nearlyFull = pickups.filter((pickup) => pickup.maxPlayers - pickup.confirmedCount <= 2 && pickup.confirmedCount < pickup.maxPlayers);

  return { pickups, hosts, venues, allVenues, nearlyFull };
}

export async function getHostDetail(hostId: string) {
  await connectToDatabase();
  const host = serializeDoc(await HostProfile.findById(hostId).lean()) as any;
  if (!host) return null;
  const pickupsRaw = await Pickup.find({
    hostId,
    date: { $gte: new Date(new Date().toDateString()) },
    status: { $ne: "cancelled" }
  }).sort({ date: 1, startTime: 1 }).lean();
  const pickups = serializeDoc(pickupsRaw) as any[];
  const counts = await getPickupCounts(pickups.map((pickup) => String(pickup._id)));
  const followers = await Follow.countDocuments({ hostId });
  return {
    host,
    followers,
    pickups: pickups.map((pickup) => ({ ...pickup, ...(counts.get(String(pickup._id)) ?? { confirmedCount: 0, waitingCount: 0 }) }))
  };
}

export async function getVenueDetail(venueId: string) {
  await connectToDatabase();
  const venue = serializeDoc(await Venue.findById(venueId).lean()) as any;
  if (!venue) return null;
  const pickupsRaw = await Pickup.find({
    venueId,
    date: { $gte: new Date(new Date().toDateString()) },
    status: { $ne: "cancelled" }
  }).sort({ date: 1, startTime: 1 }).lean();
  const pickups = serializeDoc(pickupsRaw) as any[];
  const hostIds = [...new Set(pickups.map((pickup) => String(pickup.hostId)))];
  const hosts = serializeDoc(await HostProfile.find({ _id: { $in: hostIds } }).lean()) as any[];
  const counts = await getPickupCounts(pickups.map((pickup) => String(pickup._id)));
  return {
    venue,
    hosts,
    pickups: pickups.map((pickup) => ({ ...pickup, ...(counts.get(String(pickup._id)) ?? { confirmedCount: 0, waitingCount: 0 }) }))
  };
}
