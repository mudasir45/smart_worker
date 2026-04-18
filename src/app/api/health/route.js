import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({
      ok: true,
      app: "up",
      database: "not_configured",
    });
  }

  try {
    await connectDB();
    return NextResponse.json({
      ok: true,
      app: "up",
      database: "connected",
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        app: "up",
        database: "error",
        message: error.message,
      },
      { status: 503 },
    );
  }
}
