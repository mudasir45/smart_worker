import mongoose from "mongoose";

const STATUSES = ["pending", "confirmed", "declined", "cancelled"];

const bookingSchema = new mongoose.Schema(
  {
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Worker",
      required: true,
      index: true,
    },
    /** Logged-in customer who created the request (for notifications & “My requests”). */
    customerUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    serviceName: { type: String, required: true, trim: true },
    servicePricePkr: { type: Number, required: true, min: 0 },
    description: { type: String, required: true, trim: true },
    /** YYYY-MM-DD */
    preferredDate: { type: String, required: true, trim: true },
    preferredTime: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, default: "" },
    status: {
      type: String,
      enum: STATUSES,
      default: "pending",
      index: true,
    },
    providerRespondedAt: { type: Date },
  },
  { timestamps: true },
);

bookingSchema.index({ workerId: 1, status: 1, createdAt: -1 });

export const Booking =
  mongoose.models.Booking ?? mongoose.model("Booking", bookingSchema);

export const BOOKING_STATUSES = STATUSES;
