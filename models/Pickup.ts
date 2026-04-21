import mongoose, { Schema, model, models } from "mongoose";
import type { PricingRule, RoundingRule, SessionStatus, SportType, VenueSnapshot } from "@/types/domain";

export interface IPickup {
  _id: mongoose.Types.ObjectId;
  title: string;
  hostId: mongoose.Types.ObjectId;
  sportType: SportType;
  venueId: mongoose.Types.ObjectId;
  venueSnapshot: VenueSnapshot;
  date: Date;
  startTime: string;
  endTime: string;
  registrationDeadline?: Date;
  maxPlayers: number;
  minPlayers: number;
  courtFee: number;
  extraFee: number;
  pricingRule: PricingRule;
  roundingRule: RoundingRule;
  allowWaitingList: boolean;
  status: SessionStatus;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const VenueSnapshotSchema = new Schema<VenueSnapshot>(
  {
    name: { type: String, required: true },
    address: { type: String, required: true }
  },
  { _id: false }
);

const PickupSchema = new Schema<IPickup>(
  {
    title: { type: String, required: true, trim: true },
    hostId: { type: Schema.Types.ObjectId, ref: "HostProfile", required: true, index: true },
    sportType: { type: String, required: true },
    venueId: { type: Schema.Types.ObjectId, ref: "Venue", required: true, index: true },
    venueSnapshot: { type: VenueSnapshotSchema, required: true },
    date: { type: Date, required: true, index: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    registrationDeadline: { type: Date },
    maxPlayers: { type: Number, required: true, min: 1 },
    minPlayers: { type: Number, default: 2, min: 1 },
    courtFee: { type: Number, default: 0, min: 0 },
    extraFee: { type: Number, default: 0, min: 0 },
    pricingRule: { type: String, enum: ["split_evenly"], default: "split_evenly" },
    roundingRule: { type: String, enum: ["ceil_1000"], default: "ceil_1000" },
    allowWaitingList: { type: Boolean, default: true },
    status: { type: String, enum: ["open", "full", "closed", "completed", "cancelled"], default: "open" },
    notes: { type: String, default: "" }
  },
  { timestamps: true }
);

PickupSchema.index({ sportType: 1, date: 1 });
PickupSchema.index({ venueId: 1, date: 1 });

export const Pickup = models.Pickup || model<IPickup>("Pickup", PickupSchema);
