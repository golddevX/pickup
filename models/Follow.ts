import mongoose, { Schema, model, models } from "mongoose";

export interface IFollow {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  hostId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FollowSchema = new Schema<IFollow>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    hostId: { type: Schema.Types.ObjectId, ref: "HostProfile", required: true }
  },
  { timestamps: true }
);

FollowSchema.index({ userId: 1, hostId: 1 }, { unique: true });

export const Follow = models.Follow || model<IFollow>("Follow", FollowSchema);
