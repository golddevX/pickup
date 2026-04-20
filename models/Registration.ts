import mongoose, { Schema, model, models } from "mongoose";
import type { PaymentStatus, RegistrationStatus } from "@/types/domain";

export interface IRegistration {
  _id: mongoose.Types.ObjectId;
  sessionId: mongoose.Types.ObjectId;
  playerName: string;
  playerPhone: string;
  status: RegistrationStatus;
  paymentStatus: PaymentStatus;
  amountDue: number;
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RegistrationSchema = new Schema<IRegistration>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: "Session", required: true, index: true },
    playerName: { type: String, required: true, trim: true },
    playerPhone: { type: String, required: true, trim: true },
    status: { type: String, enum: ["confirmed", "waiting", "cancelled"], default: "confirmed" },
    paymentStatus: { type: String, enum: ["paid", "unpaid"], default: "unpaid" },
    amountDue: { type: Number, default: 0, min: 0 },
    joinedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

RegistrationSchema.index(
  { sessionId: 1, playerPhone: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: "cancelled" } } }
);

RegistrationSchema.index({ sessionId: 1, status: 1, joinedAt: 1 });

export const Registration =
  models.Registration || model<IRegistration>("Registration", RegistrationSchema);
