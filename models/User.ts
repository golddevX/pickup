import mongoose, { Schema, model, models } from "mongoose";
import type { UserRole } from "@/types/domain";

export interface IUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin", "host", "player", "manager"], default: "player" }
  },
  { timestamps: true }
);

export const User = models.User || model<IUser>("User", UserSchema);
