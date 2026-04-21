import mongoose, { Schema, model, models } from "mongoose";
import type { SportType } from "@/types/domain";

export interface IHostProfile {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  displayName: string;
  avatar: string;
  bio: string;
  sportTypes: SportType[];
  areas: string[];
  favoriteVenueIds: mongoose.Types.ObjectId[];
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HostProfileSchema = new Schema<IHostProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    displayName: { type: String, required: true, trim: true },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "" },
    sportTypes: [{ type: String }],
    areas: [{ type: String }],
    favoriteVenueIds: [{ type: Schema.Types.ObjectId, ref: "Venue" }],
    isVerified: { type: Boolean, default: false }
  },
  { timestamps: true }
);

HostProfileSchema.index({ displayName: 1 });
HostProfileSchema.index({ sportTypes: 1 });
HostProfileSchema.index({ areas: 1 });

export const HostProfile =
  models.HostProfile || model<IHostProfile>("HostProfile", HostProfileSchema);
