import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { sendBookingResponseEmail } from "@/lib/send-email";
import { Booking } from "@/models/booking";
import { Notification } from "@/models/notification";
import { User } from "@/models/user";
import { Worker } from "@/models/worker";

/**
 * PATCH /api/bookings/[id]
 * Body: { action: "confirm" | "decline" }
 * Only the worker owner may respond; notifies the customer when possible.
 */
export async function PATCH(request, { params }) {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid booking id." }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const action = body.action;
  if (action !== "confirm" && action !== "decline") {
    return NextResponse.json(
      { error: "action must be confirm or decline." },
      { status: 400 },
    );
  }

  try {
    await connectDB();
  } catch (e) {
    return NextResponse.json(
      {
        error: "database_error",
        message: e instanceof Error ? e.message : "DB error",
      },
      { status: 503 },
    );
  }

  const booking = await Booking.findById(id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  const worker = await Worker.findById(booking.workerId).lean();
  if (!worker?.userId) {
    return NextResponse.json(
      { error: "This worker profile cannot be managed here." },
      { status: 403 },
    );
  }

  if (String(worker.userId) !== session.user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (booking.status !== "pending") {
    return NextResponse.json(
      { error: "This booking is no longer pending." },
      { status: 409 },
    );
  }

  booking.status = action === "confirm" ? "confirmed" : "declined";
  booking.providerRespondedAt = new Date();
  await booking.save();

  const workerName = worker.name ?? "Your provider";

  if (booking.customerUserId) {
    const title =
      action === "confirm" ? "Booking accepted" : "Booking declined";
    const message =
      action === "confirm"
        ? `${workerName} accepted your request for “${booking.serviceName}”.`
        : `${workerName} declined your request for “${booking.serviceName}”.`;

    await Notification.create({
      userId: booking.customerUserId,
      type: "booking_response",
      title,
      message,
      bookingId: booking._id,
      read: false,
    });

    try {
      const customer = await User.findById(booking.customerUserId)
        .select("email name")
        .lean()
        .exec();
      const to =
        typeof customer?.email === "string" && customer.email.trim()
          ? customer.email.trim()
          : typeof booking.customerEmail === "string"
            ? booking.customerEmail.trim()
            : "";
      if (to) {
        await sendBookingResponseEmail({
          to,
          customerName: customer?.name ?? booking.customerName,
          workerName,
          serviceName: booking.serviceName,
          status: booking.status,
        });
      }
    } catch (e) {
      console.error("[bookings PATCH] email notify failed", e);
    }
  }

  return NextResponse.json({
    ok: true,
    booking: {
      id: String(booking._id),
      status: booking.status,
      providerRespondedAt: booking.providerRespondedAt.toISOString(),
    },
  });
}
