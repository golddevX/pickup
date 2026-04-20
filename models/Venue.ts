import mongoose, { Schema, model, models } from "mongoose";
import type { SportType } from "@/types/domain";

export interface IVenue {
  _id: mongoose.Types.ObjectId;
  name: string;
  address: string;
  sportType: SportType;
  defaultPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const VenueSchema = new Schema<IVenue>(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    sportType: { type: String, required: true },
    defaultPrice: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

export const Venue = models.Venue || model<IVenue>("Venue", VenueSchema);
