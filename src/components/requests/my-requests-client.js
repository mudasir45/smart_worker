"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

function statusBadge(status) {
  const map = {
    pending: "bg-amber-100 text-amber-900",
    confirmed: "bg-emerald-100 text-emerald-900",
    declined: "bg-rose-100 text-rose-900",
    cancelled: "bg-slate-200 text-slate-800",
  };
  return map[status] ?? "bg-slate-100 text-slate-800";
}

export function MyRequestsClient() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [clearing, setClearing] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const [bRes, nRes] = await Promise.all([
        fetch("/api/bookings/customer", { cache: "no-store" }),
        fetch("/api/notifications", { cache: "no-store" }),
      ]);
      const bData = await bRes.json().catch(() => ({}));
      const nData = await nRes.json().catch(() => ({}));

      if (!bRes.ok) {
        setError(
          typeof bData.error === "string"
            ? bData.error
            : "Could not load data.",
        );
        setBookings([]);
        setNotifications([]);
        return;
      }
      setBookings(Array.isArray(bData.bookings) ? bData.bookings : []);
      setNotifications(
        nRes.ok && Array.isArray(nData.notifications)
          ? nData.notifications
          : [],
      );
    } catch {
      setError("Network error.");
      setBookings([]);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function markAllRead() {
    setClearing(true);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ readAll: true }),
      });
      await load();
      router.refresh();
    } finally {
      setClearing(false);
    }
  }

  const hasUnread = notifications.some((n) => !n.read);

  return (
    <main className="flex-1 bg-[#f8fafc] pb-12 pt-8">
      <Container className="max-w-3xl">
        <nav className="mb-6 text-sm text-[#64748b]" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#1e40af]">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="font-medium text-[#0f172a]">My requests</li>
          </ol>
        </nav>

        <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-[#0f172a]">My requests</h1>
          <p className="mt-2 text-sm text-[#64748b]">
            Booking requests you have sent to workers. When a provider accepts
            or declines, you will see an update below and in notifications.
          </p>
        </div>

        {error
          ? <p className="mt-4 text-sm text-[#b91c1c]" role="alert">
              {error}
            </p>
          : null}

        {loading
          ? <div className="flex justify-center py-16">
              <Spinner className="h-8 w-8 text-[#1e40af]" />
            </div>
          : null}

        {!loading && notifications.length > 0
          ? <div className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[#0f172a]">
                  Notifications
                </h2>
                {hasUnread
                  ? <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={clearing}
                      onClick={markAllRead}
                    >
                      {clearing ? "…" : "Mark all as read"}
                    </Button>
                  : null}
              </div>
              <ul className="mt-4 space-y-3">
                {notifications.map((n) => (
                  <li
                    key={n.id}
                    className={cn(
                      "rounded-xl border p-4 text-sm",
                      n.read
                        ? "border-[#e5e7eb] bg-[#fafafa]"
                        : "border-[#bfdbfe] bg-[#eff6ff]",
                    )}
                  >
                    <p className="font-semibold text-[#0f172a]">{n.title}</p>
                    <p className="mt-1 text-[#334155]">{n.message}</p>
                    <p className="mt-2 text-xs text-[#64748b]">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          : null}

        {!loading && bookings.length > 0
          ? <div className="mt-8">
              <h2 className="text-lg font-semibold text-[#0f172a]">
                Your bookings
              </h2>
              <ul className="mt-4 space-y-4">
                {bookings.map((b) => (
                  <li
                    key={b.id}
                    className="rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                          statusBadge(b.status),
                        )}
                      >
                        {b.status}
                      </span>
                      <p className="text-sm font-semibold text-[#f97316]">
                        PKR {b.servicePricePkr.toLocaleString("en-PK")}
                      </p>
                    </div>
                    <p className="mt-2 font-medium text-[#0f172a]">
                      {b.serviceName}
                    </p>
                    <p className="mt-2 text-sm text-[#64748b]">
                      {b.preferredDate} at {b.preferredTime} · {b.address}
                    </p>
                    <p className="mt-1 text-xs text-[#94a3b8]">
                      Requested {new Date(b.createdAt).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          : null}

        {!loading && bookings.length === 0
          ? <p className="mt-10 rounded-xl border border-dashed border-[#cbd5e1] bg-white py-10 text-center text-sm text-[#64748b]">
              You have not sent any booking requests yet.{" "}
              <Link
                href="/search"
                className="font-medium text-[#1e40af] hover:underline"
              >
                Find a worker
              </Link>
            </p>
          : null}
      </Container>
    </main>
  );
}
