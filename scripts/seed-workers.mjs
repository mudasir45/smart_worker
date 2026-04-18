/**
 * Seed sample workers into MongoDB.
 * Usage: npm run seed:workers
 * Requires MONGODB_URI in .env.local (Node loads via --env-file in npm script).
 */

import mongoose from "mongoose";

const SERVICES = ["electrician", "plumber", "carpenter", "mechanic"];

const offeredServiceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    pricePkr: { type: Number, required: true },
  },
  { _id: false },
);

const reviewSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    author: { type: String, default: "Verified customer" },
    rating: { type: Number, min: 1, max: 5, default: 5 },
  },
  { _id: false },
);

const workerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    service: { type: String, required: true, enum: SERVICES },
    city: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 0, max: 5 },
    priceTier: { type: Number, required: true, min: 1, max: 5 },
    distanceKm: { type: Number, required: true, min: 0 },
    available: { type: Boolean, default: true },
    about: { type: String, default: "" },
    services: { type: [offeredServiceSchema], default: [] },
    reviews: { type: [reviewSchema], default: [] },
  },
  { timestamps: true },
);

const Worker = mongoose.models.Worker ?? mongoose.model("Worker", workerSchema);

const seed = [
  {
    name: "Muhammad Ali",
    service: "electrician",
    city: "Lahore",
    rating: 4.9,
    priceTier: 2,
    distanceKm: 2.3,
    available: true,
    about:
      "Professional electrician with 8+ years of experience. Specialized in residential wiring, circuit breaker installation, and electrical troubleshooting. Certified by Pakistan Engineering Council. Committed to safe, code-compliant work and clear communication.",
    services: [
      { name: "Wiring installation", pricePkr: 2500 },
      { name: "Circuit breaker repair", pricePkr: 1800 },
      { name: "Fan installation", pricePkr: 1200 },
      { name: "Socket / switch replacement", pricePkr: 800 },
    ],
    reviews: [
      {
        text: "Excellent work! Fixed all wiring issues in one visit.",
        author: "Ahmed R.",
        rating: 5,
      },
      {
        text: "Professional and punctual. Would recommend.",
        author: "Sara K.",
        rating: 5,
      },
      {
        text: "Very skilled and reasonable pricing.",
        author: "Omar H.",
        rating: 5,
      },
    ],
  },
  {
    name: "Bilal Ahmed",
    service: "plumber",
    city: "Karachi",
    rating: 4.7,
    priceTier: 3,
    distanceKm: 4.5,
    available: true,
    about:
      "Licensed plumber handling leaks, pipe installation, and bathroom fittings. Fast diagnostics and tidy job sites.",
    services: [
      { name: "Leak detection & repair", pricePkr: 2200 },
      { name: "Water tank & geyser fitting", pricePkr: 3500 },
      { name: "Drain cleaning", pricePkr: 1500 },
      { name: "Bathroom fixture install", pricePkr: 2800 },
    ],
    reviews: [
      {
        text: "Fixed our kitchen leak same day.",
        author: "Fatima A.",
        rating: 5,
      },
      { text: "Fair rates and clean work.", author: "Hassan M.", rating: 4 },
    ],
  },
  {
    name: "Rizwan Malik",
    service: "carpenter",
    city: "Islamabad",
    rating: 4.8,
    priceTier: 2,
    distanceKm: 6.2,
    available: true,
    about:
      "Custom woodwork, doors, cabinets, and furniture repair. Detail-oriented finishing and on-time delivery.",
    services: [
      { name: "Door & frame repair", pricePkr: 4000 },
      { name: "Kitchen cabinet work", pricePkr: 12000 },
      { name: "Shelving & storage", pricePkr: 5500 },
    ],
    reviews: [
      { text: "Beautiful cabinet work.", author: "Ayesha N.", rating: 5 },
      { text: "Reliable and skilled.", author: "Bilal S.", rating: 5 },
    ],
  },
  {
    name: "Usman Tariq",
    service: "mechanic",
    city: "Lahore",
    rating: 4.6,
    priceTier: 4,
    distanceKm: 3.8,
    available: true,
    about:
      "Mobile and workshop mechanic for routine service, brakes, and diagnostics. Works on local and imported vehicles.",
    services: [
      { name: "General service & oil change", pricePkr: 4500 },
      { name: "Brake service", pricePkr: 8000 },
      { name: "Battery & electrical check", pricePkr: 2000 },
    ],
    reviews: [
      { text: "Honest diagnosis, no upsell.", author: "Kamran P.", rating: 5 },
    ],
  },
  {
    name: "Kamran Shah",
    service: "electrician",
    city: "Faisalabad",
    rating: 4.5,
    priceTier: 3,
    distanceKm: 8.0,
    available: true,
    about:
      "Industrial and home electrical work. Panel upgrades, motor connections, and safety inspections.",
    services: [
      { name: "Panel upgrade", pricePkr: 15000 },
      { name: "New wiring (per point)", pricePkr: 900 },
      { name: "Motor connection", pricePkr: 3500 },
    ],
    reviews: [
      { text: "Solid industrial experience.", author: "Rashid T.", rating: 4 },
    ],
  },
  {
    name: "Faisal Khan",
    service: "plumber",
    city: "Rawalpindi",
    rating: 4.9,
    priceTier: 2,
    distanceKm: 1.2,
    available: true,
    about:
      "Emergency plumbing and scheduled maintenance. Available evenings for urgent leaks.",
    services: [
      { name: "Emergency call-out", pricePkr: 3000 },
      { name: "Pipe replacement", pricePkr: 5000 },
      { name: "Tap & mixer install", pricePkr: 1800 },
    ],
    reviews: [
      {
        text: "Came late night and fixed burst pipe.",
        author: "Nadia L.",
        rating: 5,
      },
      { text: "Polite and fast.", author: "Imran Q.", rating: 5 },
    ],
  },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error(
      "Missing MONGODB_URI. Set it in .env.local and run: npm run seed:workers",
    );
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  await Worker.deleteMany({});
  await Worker.insertMany(seed);
  console.log(`Inserted ${seed.length} workers.`);
  await mongoose.disconnect();
}

function printConnectionHelp(uri, err) {
  const isLocal = /127\.0\.0\.1|localhost/.test(uri) && /27017/.test(uri);
  const msg = String(err?.message ?? err?.cause?.message ?? err ?? "");
  const refused = err?.code === "ECONNREFUSED" || /ECONNREFUSED/i.test(msg);

  if (isLocal && refused) {
    console.error(`
Could not connect to MongoDB at localhost:27017.

Your MONGODB_URI points at local MongoDB, but nothing is listening there.
Do one of the following:

  • Start MongoDB locally (e.g. sudo systemctl start mongod on Linux, or
    open MongoDB Compass / install MongoDB Community).

  • Run MongoDB in Docker, for example:
    docker run -d --name mongo -p 27017:27017 mongo:7

  • Or use a hosted database (MongoDB Atlas) and set MONGODB_URI in .env.local
    to the Atlas connection string instead of localhost.
`);
    return;
  }

  console.error(err);
}

main().catch((e) => {
  const uri = process.env.MONGODB_URI ?? "";
  printConnectionHelp(uri, e);
  process.exit(1);
});
