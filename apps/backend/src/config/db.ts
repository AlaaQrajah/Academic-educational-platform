import mongoose from "mongoose";
import { env } from "./env";
import { logger } from "@/utils/logger";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  __mongooseCache?: MongooseCache;
};

const cached: MongooseCache = globalForMongoose.__mongooseCache ?? {
  conn: null,
  promise: null,
};

globalForMongoose.__mongooseCache = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    const uri = env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not configured in environment variables");
    }

    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
      })
      .then((instance) => {
        logger.info("Connected to MongoDB");
        return instance;
      })
      .catch((error) => {
        cached.promise = null;
        logger.error({ err: error }, "MongoDB connection failed");
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
