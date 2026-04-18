import mongoose from "mongoose";
import { WORKER_SERVICES as SERVICES } from "@/lib/worker-services";

const offeredServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    pricePkr: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const workerReviewSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    author: { type: String, trim: true, default: "Verified customer" },
    rating: { type: Number, min: 1, max: 5, default: 5 },
  },
  { _id: false },
);

const workerSchema = new mongoose.Schema(
  {
    /** Set when a worker profile is owned by a registered user (seed data omits this). */
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      unique: true,
      sparse: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    service: {
      type: String,
      required: true,
      enum: SERVICES,
      index: true,
    },
    city: { type: String, required: true, trim: true },
    rating: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
    },
    /** Lower = cheaper (1–5) for sorting by “price”. */
    priceTier: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    /** Simulated km from a reference point for “distance” sort. */
    distanceKm: {
      type: Number,
      required: true,
      min: 0,
    },
    available: { type: Boolean, default: true, index: true },
    /** Long bio for profile page. */
    about: { type: String, default: "", trim: true },
    /** Priced line items for “Services & pricing”. */
    services: { type: [offeredServiceSchema], default: [] },
    /** Short reviews shown on profile. */
    reviews: { type: [workerReviewSchema], default: [] },
  },
  { timestamps: true },
);

export const Worker =
  mongoose.models.Worker ?? mongoose.model("Worker", workerSchema);

export { SERVICES as WORKER_SERVICES };
