import mongoose, { Schema, model, models } from "mongoose";
import type { SportType } from "@/types/domain";

export interface IVenue {
  _id: mongoose.Types.ObjectId;
  name: string;
  address: string;
  area: string;
  sportType: SportType;
  sportTypes: SportType[];
  defaultPrice: number;
  amenities: string[];
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

const VenueSchema = new Schema<IVenue>(
  {
    name: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    area: { type: String, default: "", trim: true },
    sportType: { type: String, required: true },
    sportTypes: [{ type: String }],
    defaultPrice: { type: Number, default: 0, min: 0 },
    amenities: [{ type: String }],
    images: [{ type: String }]
  },
  { timestamps: true }
);

export const Venue = models.Venue || model<IVenue>("Venue", VenueSchema);
