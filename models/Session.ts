import mongoose, { Schema, model, models } from "mongoose";
import type { SessionStatus, SportType, VenueSnapshot } from "@/types/domain";

export interface ISession {
  _id: mongoose.Types.ObjectId;
  title: string;
  sportType: SportType;
  date: Date;
  startTime: string;
  endTime: string;
  venueId: mongoose.Types.ObjectId;
  venueSnapshot: VenueSnapshot;
  maxPlayers: number;
  courtFee: number;
  status: SessionStatus;
  notes?: string;
  createdBy?: mongoose.Types.ObjectId;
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

const SessionSchema = new Schema<ISession>(
  {
    title: { type: String, required: true, trim: true },
    sportType: { type: String, required: true },
    date: { type: Date, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String, required: true },
    venueId: { type: Schema.Types.ObjectId, ref: "Venue", required: true },
    venueSnapshot: { type: VenueSnapshotSchema, required: true },
    maxPlayers: { type: Number, required: true, min: 1 },
    courtFee: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ["open", "full", "closed", "completed"], default: "open" },
    notes: { type: String, default: "" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

SessionSchema.index({ date: 1, startTime: 1 });

export const Session = models.Session || model<ISession>("Session", SessionSchema);
