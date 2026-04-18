import mongoose from "mongoose";
import { cache } from "react";
import { connectDB } from "@/lib/mongodb";
import { workerHasRegisteredServiceLines } from "@/lib/worker-for-user";
import { getDisplayRating, roundRatingOneDecimal } from "@/lib/worker-rating";
import { Worker } from "@/models/worker";

function serialize(doc) {
  const reviews = Array.isArray(doc.reviews) ? doc.reviews : [];
  const stats = getDisplayRating({ ...doc, reviews });

  return {
    id: String(doc._id),
    name: doc.name,
    service: doc.service,
    city: doc.city,
    /** Shown in UI: average of review ratings when present, else stored aggregate. */
    rating: roundRatingOneDecimal(stats.value),
    ratingReviewCount: stats.reviewCount,
    priceTier: doc.priceTier,
    distanceKm: doc.distanceKm,
    available: doc.available,
    about: doc.about ?? "",
    services: Array.isArray(doc.services) ? doc.services : [],
    reviews,
  };
}

/**
 * Load one worker by MongoDB ObjectId. Returns null if missing, invalid id, or DB error.
 */
export async function getWorkerById(id) {
  if (!process.env.MONGODB_URI) return null;
  if (!mongoose.Types.ObjectId.isValid(id)) return null;

  try {
    await connectDB();
    const doc = await Worker.findById(id).lean().exec();
    return doc ? serialize(doc) : null;
  } catch {
    return null;
  }
}

/**
 * Worker owned by this user with ≥1 priced service line — same rule as
 * `getWorkerProfileForUserId`, but returns the full serialized worker for the dashboard UI.
 * Prefer `getCachedProviderDashboardWorker` in layout + `/dashboard` so one DB read runs per request.
 */
export async function getProviderDashboardWorkerByUserId(userId) {
  if (!process.env.MONGODB_URI) return null;
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) return null;
  try {
    await connectDB();
  } catch {
    return null;
  }
  const doc = await Worker.findOne({
    userId: new mongoose.Types.ObjectId(userId),
  })
    .lean()
    .exec();
  if (!doc) return null;
  if (!workerHasRegisteredServiceLines(doc.services)) return null;
  return serialize(doc);
}

/** Dedupes layout + page in the same RSC request. */
export const getCachedProviderDashboardWorker = cache(async (userId) =>
  getProviderDashboardWorkerByUserId(userId),
);
