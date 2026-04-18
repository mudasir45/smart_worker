"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

function statusBadge(status) {
  const map = {
    pending: "bg-amber-100 text-amber-900 ring-1 ring-amber-200/80",
    confirmed: "bg-emerald-100 text-emerald-900 ring-1 ring-emerald-200/80",
    declined: "bg-rose-100 text-rose-900 ring-1 ring-rose-200/80",
    cancelled: "bg-slate-200 text-slate-800 ring-1 ring-slate-300/80",
  };
  return map[status] ?? "bg-slate-100 text-slate-800";
}

function statusBorder(status) {
  const map = {
    pending: "border-l-amber-500",
    confirmed: "border-l-emerald-500",
    declined: "border-l-rose-500",
    cancelled: "border-l-slate-400",
  };
  return map[status] ?? "border-l-slate-300";
}

const defaultStats = {
  monthLabel: "",
  pendingNow: 0,
  receivedThisMonth: 0,
  acceptedThisMonth: 0,
  declinedThisMonth: 0,
  revenueThisMonth: 0,
};

/**
 * @param {{ worker: { id: string, name: string }; minimal?: boolean }} props
 */
export function ProviderDashboard({ worker, minimal = false }) {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(defaultStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [armedDeclineId, setArmedDeclineId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch(
        `/api/bookings?workerId=${encodeURIComponent(worker.id)}`,
        { cache: "no-store" },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Could not load bookings.");
        setBookings([]);
        setStats(defaultStats);
        return;
      }
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
      if (data.stats && typeof data.stats === "object") {
        setStats({ ...defaultStats, ...data.stats });
      } else {
        setStats(defaultStats);
      }
    } catch {
      setError("Network error.");
      setBookings([]);
      setStats(defaultStats);
    } finally {
      setLoading(false);
    }
  }, [worker.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);

  const filtered = useMemo(() => {
    if (filter === "all") return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  const counts = useMemo(() => {
    const c = { all: bookings.length, pending: 0, confirmed: 0, declined: 0 };
    for (const b of bookings) {
      if (b.status === "pending") c.pending++;
      if (b.status === "confirmed") c.confirmed++;
      if (b.status === "declined") c.declined++;
    }
    return c;
  }, [bookings]);

  async function respond(bookingId, action) {
    setActingId(bookingId);
    setError("");
    try {
      const res = await fetch(
        `/api/bookings/${encodeURIComponent(bookingId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof data.error === "string" ? data.error : "Action failed.",
        );
        return;
      }
      setArmedDeclineId(null);
      await load();
    } catch {
      setError("Network error.");
    } finally {
      setActingId(null);
    }
  }

  return (
    <main className="flex-1 bg-gradient-to-b from-[#f1f5f9] via-[#f8fafc] to-[#f8fafc] pb-16 pt-6 sm:pt-8">
      <Container className={minimal ? "max-w-3xl" : "max-w-5xl"}>
        {!minimal
          ? <nav
              className="mb-5 text-sm text-[#64748b]"
              aria-label="Breadcrumb"
            >
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-[#1e40af]">
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="font-medium text-[#0f172a]">Dashboard</li>
              </ol>
            </nav>
          : null}

        <header className="flex flex-col gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <h1
              className={cn(
                "font-bold tracking-tight text-[#0f172a]",
                minimal ? "text-xl" : "text-2xl sm:text-3xl",
              )}
            >
              Provider dashboard
            </h1>
            <p className="mt-1 text-sm text-[#64748b]">
              <span className="font-semibold text-[#0f172a]">
                {worker.name}
              </span>
              {" · "}
              Accept or decline requests. Customers get an in-app notification
              and an email when you respond.
            </p>
          </div>
          <Link
            href="/dashboard/services"
            className="inline-flex shrink-0 items-center justify-center rounded-xl border-2 border-[#1e40af] bg-[#eff6ff] px-4 py-2.5 text-sm font-semibold text-[#1e40af] transition-colors hover:bg-[#dbeafe]"
          >
            Update services &amp; pricing
          </Link>
        </header>

        {!loading && !minimal
          ? <section
              className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
              aria-label={`Booking statistics for ${stats.monthLabel}`}
            >
              <StatCard
                label="Needs action"
                value={stats.pendingNow}
                hint="Pending requests"
                accent="border-t-4 border-t-amber-500"
              />
              <StatCard
                label="Received"
                value={stats.receivedThisMonth}
                hint={stats.monthLabel || "This month"}
                accent="border-t-4 border-t-[#3b82f6]"
              />
              <StatCard
                label="Accepted"
                value={stats.acceptedThisMonth}
                hint={stats.monthLabel || "This month"}
                accent="border-t-4 border-t-emerald-500"
              />
              <StatCard
                label="Est. revenue"
                value={`PKR ${stats.revenueThisMonth.toLocaleString("en-PK")}`}
                hint="Accepted (month)"
                accent="border-t-4 border-t-[#f97316]"
                valueClass="text-lg font-bold tabular-nums sm:text-xl"
              />
            </section>
          : null}

        {!loading && minimal
          ? <section className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <MiniStat label="Pending" value={stats.pendingNow} />
              <MiniStat label="In (mo.)" value={stats.receivedThisMonth} />
              <MiniStat label="OK (mo.)" value={stats.acceptedThisMonth} />
              <MiniStat
                label="PKR (mo.)"
                value={stats.revenueThisMonth.toLocaleString("en-PK")}
              />
            </section>
          : null}

        {stats.declinedThisMonth > 0 && !minimal
          ? <p className="mt-2 text-xs text-[#64748b]">
              Declined this month:{" "}
              <span className="font-medium text-[#0f172a]">
                {stats.declinedThisMonth}
              </span>
            </p>
          : null}

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-[#0f172a]">
            Incoming requests
          </h2>
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter by status"
          >
            {[
              ["all", "All"],
              ["pending", "Pending"],
              ["confirmed", "Accepted"],
              ["declined", "Declined"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => {
                  setFilter(key);
                  setArmedDeclineId(null);
                }}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  filter === key
                    ? "bg-[#1e40af] text-white shadow-sm"
                    : "bg-white text-[#475569] ring-1 ring-[#e2e8f0] hover:bg-[#f8fafc]",
                )}
              >
                {label}
                <span className="ml-1 tabular-nums opacity-80">
                  ({key === "all" ? counts.all : (counts[key] ?? 0)})
                </span>
              </button>
            ))}
          </div>
        </div>

        {error
          ? <p
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
              role="alert"
            >
              {error}
            </p>
          : null}

        {loading
          ? <div className="flex justify-center py-20">
              <Spinner className="h-9 w-9 text-[#1e40af]" />
            </div>
          : <ul className="mt-6 space-y-4">
              {filtered.map((b) => (
                <li
                  key={b.id}
                  className={cn(
                    "overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white shadow-sm transition-shadow hover:shadow-md",
                    "border-l-4",
                    statusBorder(b.status),
                  )}
                >
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                            statusBadge(b.status),
                          )}
                        >
                          {b.status}
                        </span>
                        <p className="mt-3 text-lg font-semibold text-[#0f172a]">
                          {b.customerName}
                        </p>
                        <p className="text-sm text-[#64748b]">
                          {b.customerPhone}
                          {b.customerEmail ? ` · ${b.customerEmail}` : null}
                        </p>
                      </div>
                      <p className="text-right text-lg font-bold text-[#f97316]">
                        PKR {b.servicePricePkr.toLocaleString("en-PK")}
                      </p>
                    </div>

                    <p className="mt-4 font-medium text-[#0f172a]">
                      {b.serviceName}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#334155]">
                      {b.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#64748b]">
                      <span>
                        {b.preferredDate} at {b.preferredTime}
                      </span>
                      <span aria-hidden className="hidden sm:inline">
                        ·
                      </span>
                      <span className="min-w-0">{b.address}</span>
                    </div>
                    <p className="mt-2 text-xs text-[#94a3b8]">
                      Requested{" "}
                      {new Date(b.createdAt).toLocaleString(undefined, {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>

                    {b.status === "pending"
                      ? armedDeclineId === b.id
                        ? <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50/80 p-4">
                            <p className="text-sm font-medium text-rose-900">
                              Decline this request? The customer is notified by
                              email and in the app.
                            </p>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                className="border-rose-300 bg-white text-rose-800 hover:bg-rose-100"
                                disabled={actingId === b.id}
                                onClick={() => setArmedDeclineId(null)}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                className="bg-rose-600 text-white hover:bg-rose-700 hover:opacity-100"
                                disabled={actingId === b.id}
                                onClick={() => respond(b.id, "decline")}
                              >
                                {actingId === b.id
                                  ? "Declining…"
                                  : "Yes, decline"}
                              </Button>
                            </div>
                          </div>
                        : <div className="mt-5 flex flex-wrap gap-2">
                            <Button
                              type="button"
                              disabled={actingId === b.id}
                              className="bg-emerald-600 text-white hover:bg-emerald-700 hover:opacity-100"
                              onClick={() => respond(b.id, "confirm")}
                            >
                              {actingId === b.id ? "Saving…" : "Accept request"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              disabled={actingId === b.id}
                              className="border-slate-300 text-[#0f172a] hover:bg-slate-50"
                              onClick={() => setArmedDeclineId(b.id)}
                            >
                              Decline
                            </Button>
                          </div>
                      : null}
                  </div>
                </li>
              ))}
            </ul>}

        {!loading && filtered.length === 0
          ? <div className="mt-10 rounded-2xl border border-dashed border-[#cbd5e1] bg-white/80 py-14 text-center">
              <p className="text-sm font-medium text-[#475569]">
                {bookings.length === 0
                  ? "No booking requests yet."
                  : "Nothing in this filter."}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#64748b]">
                When customers book you from search, their job details appear
                here for you to accept or decline.
              </p>
            </div>
          : null}
      </Container>
    </main>
  );
}

function StatCard({ label, value, hint, accent, valueClass }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#e5e7eb] bg-white p-4 shadow-sm",
        accent,
      )}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-[#64748b]">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 text-2xl font-bold tabular-nums tracking-tight text-[#0f172a]",
          valueClass,
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-[#94a3b8]">{hint}</p>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-lg border border-[#e5e7eb] bg-white px-3 py-2 text-center shadow-sm">
      <p className="text-[10px] font-medium uppercase tracking-wide text-[#64748b]">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold text-[#0f172a]">{value}</p>
    </div>
  );
}
