import mongoose from "mongoose";
import { NextResponse } from "next/server";
import {
  getSession,
  PROVIDER_COOKIE_NAME,
  providerCookieOptions,
} from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { WORKER_SERVICES, Worker } from "@/models/worker";

/**
 * GET — current user’s worker profile for the “Provide service” form (or null).
 */
export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ worker: null, error: "not_configured" });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ worker: null }, { status: 401 });
  }

  try {
    await connectDB();
  } catch {
    return NextResponse.json(
      { worker: null, error: "database_error" },
      { status: 503 },
    );
  }

  const userId = new mongoose.Types.ObjectId(session.user.id);
  const w = await Worker.findOne({ userId }).lean().exec();
  if (!w) {
    return NextResponse.json({ worker: null });
  }

  return NextResponse.json({
    worker: {
      id: String(w._id),
      name: w.name,
      service: w.service,
      city: w.city,
      priceTier: w.priceTier,
      about: w.about ?? "",
      services: Array.isArray(w.services) ? w.services : [],
    },
  });
}

function bad(msg, status = 400) {
  return NextResponse.json({ error: msg }, { status });
}

function parseServices(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const row of raw) {
    if (!row || typeof row !== "object") return null;
    const name = typeof row.name === "string" ? row.name.trim() : "";
    const pricePkr = Number(row.pricePkr);
    if (!name || !Number.isFinite(pricePkr) || pricePkr < 0) return null;
    out.push({ name, pricePkr });
  }
  if (out.length === 0) return null;
  return out;
}

export async function POST(request) {
  if (!process.env.MONGODB_URI) {
    return bad("Database is not configured.", 503);
  }

  const session = await getSession();
  if (!session) {
    return bad("You must be signed in.", 401);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return bad("Invalid JSON body.");
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const service =
    typeof body.service === "string" ? body.service.toLowerCase().trim() : "";
  const city = typeof body.city === "string" ? body.city.trim() : "";
  const about = typeof body.about === "string" ? body.about.trim() : "";
  const priceTier = Number(body.priceTier);
  const services = parseServices(body.services);

  if (!name) return bad("Name is required.");
  if (!WORKER_SERVICES.includes(service)) {
    return bad("Select a valid service category.");
  }
  if (!city) return bad("City is required.");
  if (!Number.isInteger(priceTier) || priceTier < 1 || priceTier > 5) {
    return bad("Price tier must be between 1 and 5.");
  }
  if (!services) {
    return bad("Add at least one priced service (name and PKR amount).");
  }

  try {
    await connectDB();
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error ? e.message : "Could not connect to database.",
      },
      { status: 503 },
    );
  }

  const userId = new mongoose.Types.ObjectId(session.user.id);

  let worker = await Worker.findOne({ userId }).exec();

  if (worker) {
    worker.name = name;
    worker.service = service;
    worker.city = city;
    worker.priceTier = priceTier;
    worker.about = about;
    worker.services = services;
    await worker.save();
  } else {
    worker = await Worker.create({
      userId,
      name,
      service,
      city,
      priceTier,
      about,
      rating: 0,
      distanceKm: 0,
      available: true,
      services,
      reviews: [],
    });
  }

  const res = NextResponse.json({
    worker: {
      id: String(worker._id),
      name: worker.name,
      service: worker.service,
      city: worker.city,
    },
  });
  res.cookies.set(PROVIDER_COOKIE_NAME, "1", providerCookieOptions());
  return res;
}
