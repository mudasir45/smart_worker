import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getDisplayRating, roundRatingOneDecimal } from "@/lib/worker-rating";
import { WORKER_SERVICES, Worker } from "@/models/worker";

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * GET /api/workers?q=&service=&sort=rating|distance|price&city=&available=
 */
export async function GET(request) {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({
      workers: [],
      error: "not_configured",
      message: "Set MONGODB_URI in .env.local",
    });
  }

  try {
    await connectDB();
  } catch (e) {
    return NextResponse.json(
      {
        workers: [],
        error: "database_error",
        message: e instanceof Error ? e.message : "Connection failed",
      },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const service = (searchParams.get("service") ?? "all").toLowerCase();
  const sort = (searchParams.get("sort") ?? "rating").toLowerCase();
  const city = (searchParams.get("city") ?? "").trim();
  const availableOnly = searchParams.get("available") === "1";

  const conditions = [];

  if (availableOnly) {
    conditions.push({ available: true });
  }

  if (service !== "all" && WORKER_SERVICES.includes(service)) {
    conditions.push({ service });
  }

  if (city) {
    conditions.push({ city: new RegExp(escapeRegex(city), "i") });
  }

  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    conditions.push({
      $or: [{ name: rx }, { city: rx }, { service: rx }],
    });
  }

  let filter = {};
  if (conditions.length === 1) {
    filter = conditions[0];
  } else if (conditions.length > 1) {
    filter = { $and: conditions };
  }

  let sortSpec = { rating: -1, name: 1 };
  if (sort === "price") {
    sortSpec = { priceTier: 1, rating: -1 };
  } else if (sort === "distance") {
    sortSpec = { distanceKm: 1, rating: -1 };
  } else {
    sortSpec = { rating: -1, name: 1 };
  }

  const docs = await Worker.find(filter).sort(sortSpec).lean().exec();

  const workers = docs.map((w) => {
    const reviews = Array.isArray(w.reviews) ? w.reviews : [];
    const stats = getDisplayRating({ ...w, reviews });
    return {
      id: String(w._id),
      name: w.name,
      service: w.service,
      city: w.city,
      rating: roundRatingOneDecimal(stats.value),
      ratingReviewCount: stats.reviewCount,
      priceTier: w.priceTier,
      distanceKm: w.distanceKm,
      available: w.available,
      about: w.about ?? "",
      services: Array.isArray(w.services) ? w.services : [],
      reviews,
    };
  });

  return NextResponse.json({ workers });
}
