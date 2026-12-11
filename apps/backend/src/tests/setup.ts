import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach } from "vitest";

let mongod: MongoMemoryServer | undefined;

beforeAll(async () => {
  process.env.JWT_ACCESS_SECRET = "test_access_secret_minimum_32_characters_long_123";
  process.env.JWT_REFRESH_SECRET = "test_refresh_secret_minimum_32_characters_long_123";
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  await mongoose.connect(mongod.getUri());
});

beforeEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key]?.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});
