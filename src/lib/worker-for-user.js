import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/worker";

/**
 * @param {unknown} services — `Worker.services` from Mongo
 * @returns {boolean} At least one priced line item (registered service).
 */
export function workerHasRegisteredServiceLines(services) {
  if (!Array.isArray(services) || services.length === 0) return false;
  return services.some((row) => {
    if (!row || typeof row !== "object") return false;
    const name = String(row.name ?? "").trim();
    const rawPrice = row.pricePkr;
    const price =
      typeof rawPrice === "number" && Number.isFinite(rawPrice)
        ? rawPrice
        : Number(String(rawPrice).replace(/,/g, ""));
    return name.length > 0 && Number.isFinite(price) && price >= 0;
  });
}

/**
 * Worker profile owned by this user **and** at least one offered service line.
 * Used for dashboard access, provider nav, and provider cookie alignment.
 *
 * @param {string} userId
 * @returns {Promise<{ id: string, name: string } | null>}
 */
export async function getWorkerProfileForUserId(userId) {
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return null;
  if (!process.env.MONGODB_URI) return null;
  try {
    await connectDB();
  } catch {
    return null;
  }
  const w = await Worker.findOne({
    userId: new mongoose.Types.ObjectId(userId),
  })
    .select("_id name services")
    .lean()
    .exec();
  if (!w) return null;
  if (!workerHasRegisteredServiceLines(w.services)) return null;
  return { id: String(w._id), name: w.name };
}
