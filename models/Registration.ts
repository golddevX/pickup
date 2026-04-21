import mongoose, { Schema, model, models } from "mongoose";
import type { PaymentMethod, PaymentStatus, RegistrationStatus } from "@/types/domain";

export interface IRegistration {
  _id: mongoose.Types.ObjectId;
  sessionId?: mongoose.Types.ObjectId;
  pickupId?: mongoose.Types.ObjectId;
  playerName: string;
  playerPhone: string;
  status: RegistrationStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  amountDue: number;
  joinedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RegistrationSchema = new Schema<IRegistration>(
  {
    sessionId: { type: Schema.Types.ObjectId, ref: "Session", index: true },
    pickupId: { type: Schema.Types.ObjectId, ref: "Pickup", index: true },
    playerName: { type: String, required: true, trim: true },
    playerPhone: { type: String, required: true, trim: true },
    status: { type: String, enum: ["confirmed", "waiting", "cancelled", "attended", "absent"], default: "confirmed" },
    paymentStatus: { type: String, enum: ["paid", "unpaid", "waived"], default: "unpaid" },
    paymentMethod: { type: String, enum: ["cash", "bank_transfer", "other"], default: "cash" },
    amountDue: { type: Number, default: 0, min: 0 },
    joinedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

RegistrationSchema.index(
  { sessionId: 1, playerPhone: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: "cancelled" }, sessionId: { $exists: true } } }
);

RegistrationSchema.index(
  { pickupId: 1, playerPhone: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: "cancelled" }, pickupId: { $exists: true } } }
);

RegistrationSchema.index({ sessionId: 1, status: 1, joinedAt: 1 });
RegistrationSchema.index({ pickupId: 1, status: 1, joinedAt: 1 });

export const Registration =
  models.Registration || model<IRegistration>("Registration", RegistrationSchema);
