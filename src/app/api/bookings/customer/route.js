import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Booking } from "@/models/booking";

/**
 * GET /api/bookings/customer — bookings created by the signed-in user.
 */
export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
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

  const uid = new mongoose.Types.ObjectId(session.user.id);
  const list = await Booking.find({ customerUserId: uid })
    .sort({ createdAt: -1 })
    .lean()
    .exec();

  const bookings = list.map((b) => ({
    id: String(b._id),
    workerId: String(b.workerId),
    serviceName: b.serviceName,
    servicePricePkr: b.servicePricePkr,
    description: b.description,
    preferredDate: b.preferredDate,
    preferredTime: b.preferredTime,
    address: b.address,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    customerEmail: b.customerEmail,
    status: b.status,
    providerRespondedAt: b.providerRespondedAt
      ? b.providerRespondedAt.toISOString()
      : null,
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }));

  return NextResponse.json({ bookings });
}
