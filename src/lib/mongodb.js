import mongoose from "mongoose";

const g = globalThis;
if (!g._mongo) {
  g._mongo = { conn: null, promise: null };
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI environment variable.");
  }

  const c = g._mongo;
  if (c.conn) {
    return c.conn;
  }
  if (!c.promise) {
    c.promise = mongoose.connect(uri);
  }
  try {
    c.conn = await c.promise;
  } catch (e) {
    c.promise = null;
    throw e;
  }
  return c.conn;
}
