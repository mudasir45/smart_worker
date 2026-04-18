import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { Notification } from "@/models/notification";

/** GET — list notifications for the signed-in user (newest first). */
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
  const list = await Notification.find({ userId: uid })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean()
    .exec();

  const notifications = list.map((n) => ({
    id: String(n._id),
    type: n.type,
    title: n.title,
    message: n.message,
    bookingId: n.bookingId ? String(n.bookingId) : null,
    read: n.read,
    createdAt: n.createdAt.toISOString(),
  }));

  return NextResponse.json({ notifications });
}

/** PATCH — mark notifications read (body: { readAll?: true, ids?: string[] }). */
export async function PATCH(request) {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const uid = new mongoose.Types.ObjectId(session.user.id);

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

  if (body.readAll === true) {
    await Notification.updateMany(
      { userId: uid, read: false },
      { $set: { read: true } },
    ).exec();
    return NextResponse.json({ ok: true });
  }

  const ids = Array.isArray(body.ids) ? body.ids : [];
  const oids = ids
    .filter(
      (id) => typeof id === "string" && mongoose.Types.ObjectId.isValid(id),
    )
    .map((id) => new mongoose.Types.ObjectId(id));

  if (oids.length === 0) {
    return NextResponse.json({ error: "No valid ids." }, { status: 400 });
  }

  await Notification.updateMany(
    { _id: { $in: oids }, userId: uid },
    { $set: { read: true } },
  ).exec();

  return NextResponse.json({ ok: true });
}
