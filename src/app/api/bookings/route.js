import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Booking } from "@/models/booking";
import { Worker } from "@/models/worker";

function requireDb() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json(
      { error: "not_configured", message: "Database not configured." },
      { status: 503 },
    );
  }
  return null;
}

/** Calendar-month stats for the provider dashboard (local timezone). */
function computeProviderMonthStats(list) {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const monthStart = new Date(y, m, 1);
  const monthEnd = new Date(y, m + 1, 0, 23, 59, 59, 999);
  const monthLabel = now.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  let pendingNow = 0;
  let receivedThisMonth = 0;
  let acceptedThisMonth = 0;
  let declinedThisMonth = 0;
  let revenueThisMonth = 0;

  for (const b of list) {
    if (b.status === "pending") pendingNow++;

    const created = b.createdAt ? new Date(b.createdAt) : null;
    if (created && created >= monthStart && created <= monthEnd) {
      receivedThisMonth += 1;
    }

    const respondedAt = b.providerRespondedAt
      ? new Date(b.providerRespondedAt)
      : null;
    if (respondedAt && respondedAt >= monthStart && respondedAt <= monthEnd) {
      if (b.status === "confirmed") {
        acceptedThisMonth += 1;
        revenueThisMonth += Number(b.servicePricePkr) || 0;
      } else if (b.status === "declined") {
        declinedThisMonth += 1;
      }
    }
  }

  return {
    monthLabel,
    pendingNow,
    receivedThisMonth,
    acceptedThisMonth,
    declinedThisMonth,
    revenueThisMonth,
  };
}

/**
 * POST /api/bookings
 * Body: workerId, serviceName, servicePricePkr, description, preferredDate, preferredTime,
 *       address, customerName, customerPhone, customerEmail?
 */
export async function POST(request) {
  const cfg = requireDb();
  if (cfg) return cfg;

  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "You must be signed in to request a booking." },
      { status: 401 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const workerId =
    typeof body.workerId === "string" ? body.workerId.trim() : "";
  if (!mongoose.Types.ObjectId.isValid(workerId)) {
    return NextResponse.json({ error: "Invalid worker id." }, { status: 400 });
  }

  const serviceName =
    typeof body.serviceName === "string" ? body.serviceName.trim() : "";
  const servicePricePkr = Number(body.servicePricePkr);
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const preferredDate =
    typeof body.preferredDate === "string" ? body.preferredDate.trim() : "";
  const preferredTime =
    typeof body.preferredTime === "string" ? body.preferredTime.trim() : "";
  const address = typeof body.address === "string" ? body.address.trim() : "";
  const customerName =
    typeof body.customerName === "string" ? body.customerName.trim() : "";
  const customerPhone =
    typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
  const customerEmail =
    typeof body.customerEmail === "string" ? body.customerEmail.trim() : "";

  if (
    !serviceName ||
    !Number.isFinite(servicePricePkr) ||
    servicePricePkr < 0 ||
    !description ||
    description.length > 4000 ||
    !preferredDate ||
    !preferredTime ||
    !address ||
    !customerName ||
    !customerPhone
  ) {
    return NextResponse.json(
      { error: "Missing or invalid required fields." },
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

  const worker = await Worker.findById(workerId).lean();
  if (!worker) {
    return NextResponse.json({ error: "Worker not found." }, { status: 404 });
  }

  const doc = await Booking.create({
    workerId,
    customerUserId: new mongoose.Types.ObjectId(session.user.id),
    serviceName,
    servicePricePkr: Math.round(servicePricePkr),
    description,
    preferredDate,
    preferredTime,
    address,
    customerName,
    customerPhone,
    customerEmail,
    status: "pending",
  });

  return NextResponse.json({
    ok: true,
    booking: {
      id: String(doc._id),
      status: doc.status,
      workerId: String(doc.workerId),
    },
  });
}

/**
 * GET /api/bookings?workerId= — list bookings for a worker (provider inbox).
 */
export async function GET(request) {
  const cfg = requireDb();
  if (cfg) return cfg;

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const workerId = (searchParams.get("workerId") ?? "").trim();
  if (!mongoose.Types.ObjectId.isValid(workerId)) {
    return NextResponse.json({ error: "Invalid workerId." }, { status: 400 });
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

  const owns = await Worker.exists({
    _id: workerId,
    userId: new mongoose.Types.ObjectId(session.user.id),
  });
  if (!owns) {
    return NextResponse.json(
      { error: "You can only view bookings for your own worker profile." },
      { status: 403 },
    );
  }

  const list = await Booking.find({ workerId })
    .sort({ createdAt: -1 })
    .lean()
    .exec();

  const stats = computeProviderMonthStats(list);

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

  return NextResponse.json({ bookings, stats });
}
