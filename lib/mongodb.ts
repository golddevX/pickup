import mongoose from "mongoose";
import "dotenv/config";
import { t } from "@/lib/i18n";
type CachedConnection = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

declare global {
  var mongooseCache: CachedConnection | undefined;
}

const cached = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  const MONGODB_URI = process.env.MONGODB_URI;
  if (!MONGODB_URI) {
    throw new Error(t("database.missingUri"));
  }

  cached.promise ??= mongoose.connect(MONGODB_URI, {
    dbName: process.env.MONGODB_DB ?? "pickup"
  });

  cached.conn = await cached.promise;
  return cached.conn;
}
