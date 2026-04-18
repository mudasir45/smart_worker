"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const SERVICE_OPTIONS = [
  { value: "all", label: "All" },
  { value: "electrician", label: "Electrician" },
  { value: "plumber", label: "Plumber" },
  { value: "carpenter", label: "Carpenter" },
  { value: "mechanic", label: "Mechanic" },
];

const SORT_OPTIONS = [
  { value: "rating", label: "Rating" },
  { value: "distance", label: "Distance" },
  { value: "price", label: "Price" },
];

function serviceLabel(service) {
  return service.charAt(0).toUpperCase() + service.slice(1);
}

function ServiceGlyph({ service, className }) {
  const common = {
    className: cn("h-4 w-4 shrink-0", className),
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (service === "electrician") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Electrician</title>
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  }
  if (service === "plumber") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Plumber</title>
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    );
  }
  if (service === "carpenter") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Carpenter</title>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <title>Mechanic</title>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
    </svg>
  );
}

function UserPlaceholder({ className }) {
  return (
    <div
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e2e8f0] text-[#64748b] sm:h-14 sm:w-14",
        className,
      )}
    >
      <svg
        className="h-7 w-7 sm:h-8 sm:w-8"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden
      >
        <title>Profile</title>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    </div>
  );
}

/** Stable pseudo–job count from id (no DB field required). */
function jobsCompletedFromId(id) {
  let n = 0;
  for (let i = 0; i < id.length; i++) {
    n = (n * 31 + id.charCodeAt(i)) >>> 0;
  }
  return 80 + (n % 220);
}

/** Display hourly rate: lower price tier = cheaper (matches DB sort). */
function hourlyRatePkr(priceTier) {
  return 500 + priceTier * 75;
}

function StarMini({ className }) {
  return (
    <svg
      className={cn("h-4 w-4", className)}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <title>Rating</title>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

function WorkerCard({ w }) {
  const jobs = jobsCompletedFromId(w.id);
  const pkr = hourlyRatePkr(w.priceTier);

  return (
    <article className="flex h-full min-w-0 w-full flex-col rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="relative flex gap-3">
        <UserPlaceholder />
        <div className="min-w-0 flex-1 pr-16">
          <h2 className="text-base font-bold leading-tight text-[#0f172a] sm:text-lg">
            {w.name}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-[#64748b]">
            <ServiceGlyph service={w.service} className="text-[#64748b]" />
            <span>{serviceLabel(w.service)}</span>
          </p>
        </div>
        <div className="absolute right-0 top-0">
          {w.available
            ? <span className="inline-flex rounded-full bg-[#22c55e] px-2.5 py-0.5 text-xs font-semibold text-white">
                Available
              </span>
            : <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                Busy
              </span>}
        </div>
      </div>

      <p className="mt-1 text-xs text-[#94a3b8]">{w.city}</p>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[#f1f5f9] px-2 py-2.5 text-center">
          <div className="flex items-center justify-center gap-1 text-[#f97316]">
            <StarMini />
            <span className="text-sm font-bold text-[#0f172a]">
              {w.rating.toFixed(1)}
            </span>
          </div>
          <p className="mt-0.5 text-[10px] font-medium text-[#64748b] sm:text-xs">
            Rating
          </p>
        </div>
        <div className="rounded-xl bg-[#f1f5f9] px-2 py-2.5 text-center">
          <p className="text-sm font-bold tabular-nums text-[#0f172a]">
            {w.distanceKm.toFixed(1)}
            <span className="text-xs font-normal text-[#64748b]"> km</span>
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#64748b] sm:text-xs">
            Away
          </p>
        </div>
        <div className="rounded-xl bg-[#f1f5f9] px-2 py-2.5 text-center">
          <p className="text-sm font-bold tabular-nums text-[#0f172a]">
            {jobs}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#64748b] sm:text-xs">
            Jobs
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#f1f5f9] pt-4">
        <p className="text-lg font-bold text-[#f97316]">
          PKR {pkr.toLocaleString("en-PK")}/hr
        </p>
        <Link
          href={`/worker/${encodeURIComponent(w.id)}`}
          className="inline-flex min-w-[7rem] items-center justify-center rounded-xl bg-[#f97316] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
        >
          Book Now
        </Link>
      </div>
    </article>
  );
}

/** Wider than default `Container` so three cards have more room. */
const SEARCH_MAX_WIDTH = "max-w-7xl";

function navigateSearch(router, params) {
  const s = params.toString();
  router.push(s ? `/search?${s}` : "/search");
}

export function WorkerSearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [qInput, setQInput] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [cityInput, setCityInput] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [configError, setConfigError] = useState("");

  const rawService = searchParams.get("service");
  const service = rawService && rawService !== "" ? rawService : "all";
  const sort = searchParams.get("sort") || "rating";
  const q = searchParams.get("q") ?? "";
  const city = searchParams.get("city") ?? "";
  const available = searchParams.get("available") === "1";

  useEffect(() => {
    setQInput(q);
    setCityInput(city);
    setAvailableOnly(available);
  }, [q, city, available]);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (service && service !== "all") p.set("service", service);
    if (sort && sort !== "rating") p.set("sort", sort);
    if (city) p.set("city", city);
    if (available) p.set("available", "1");
    return p.toString();
  }, [q, service, sort, city, available]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setFetchError("");
    setConfigError("");

    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (service && service !== "all") p.set("service", service);
    if (sort) p.set("sort", sort);
    if (city) p.set("city", city);
    if (available) p.set("available", "1");

    fetch(`/api/workers?${p.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        if (data.error === "not_configured") {
          setConfigError(data.message ?? "Database not configured.");
          setWorkers([]);
          return;
        }
        if (data.error === "database_error") {
          setFetchError(data.message ?? "Could not load workers.");
          setWorkers([]);
          return;
        }
        setWorkers(Array.isArray(data.workers) ? data.workers : []);
      })
      .catch(() => {
        if (!cancelled) {
          setFetchError("Could not load workers.");
          setWorkers([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q, service, sort, city, available]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const next = new URLSearchParams(searchParams.toString());
    const qt = qInput.trim();
    if (qt) next.set("q", qt);
    else next.delete("q");
    navigateSearch(router, next);
  }

  function setService(nextService) {
    const next = new URLSearchParams(searchParams.toString());
    if (nextService === "all") next.delete("service");
    else next.set("service", nextService);
    navigateSearch(router, next);
  }

  function setSort(sortValue) {
    const next = new URLSearchParams(searchParams.toString());
    if (sortValue === "rating") next.delete("sort");
    else next.set("sort", sortValue);
    navigateSearch(router, next);
  }

  function applyFilterPanel() {
    const next = new URLSearchParams(searchParams.toString());
    const ct = cityInput.trim();
    if (ct) next.set("city", ct);
    else next.delete("city");
    if (availableOnly) next.set("available", "1");
    else next.delete("available");
    navigateSearch(router, next);
    setFiltersOpen(false);
  }

  return (
    <main className="flex flex-1 flex-col">
      <section className="bg-[#1e40af] pb-5 pt-6 text-white sm:pb-6 sm:pt-7">
        <Container className={SEARCH_MAX_WIDTH}>
          <h1 className="text-center text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Find Skilled Workers
          </h1>
          <form
            onSubmit={handleSearchSubmit}
            className="mx-auto mt-4 flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-stretch"
          >
            <label htmlFor="worker-search-q" className="sr-only">
              Search by name or service
            </label>
            <Input
              id="worker-search-q"
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder="Search by name or service..."
              className="h-12 flex-1 rounded-xl border-0 bg-white text-[#0f172a] shadow-md placeholder:text-[#64748b]"
            />
            <button
              type="submit"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center self-center rounded-full bg-[#f97316] text-white shadow-md transition-opacity hover:opacity-95 sm:self-auto"
              aria-label="Search"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <title>Search</title>
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
          </form>
        </Container>
      </section>

      <section className="border-b border-[#e2e8f0] bg-white py-4">
        <Container className={SEARCH_MAX_WIDTH}>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-sm font-medium text-[#0f172a] shadow-sm hover:bg-[#f8fafc]",
                  filtersOpen && "border-[#1e40af] ring-1 ring-[#1e40af]",
                )}
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden
                >
                  <title>Filters</title>
                  <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                Filters
              </button>
              {SERVICE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setService(opt.value)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                    service === opt.value
                      ? "border-[#f97316] bg-[#f97316] text-white"
                      : "border-[#e2e8f0] bg-white text-[#0f172a] hover:bg-[#f8fafc]",
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 self-stretch sm:self-auto lg:shrink-0">
              <svg
                className="hidden h-4 w-4 text-[#64748b] sm:block"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <title>Sort</title>
                <path d="M3 6h18M7 12h10M11 18h2" />
              </svg>
              <Label htmlFor="sort-workers" className="sr-only">
                Sort by
              </Label>
              <Select
                id="sort-workers"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-10 min-w-[140px] border-[#e2e8f0] bg-white text-[#0f172a]"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          {filtersOpen
            ? <div className="mt-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:flex sm:flex-wrap sm:items-end sm:gap-4">
                <div className="max-w-xs flex-1 space-y-2">
                  <Label htmlFor="filter-city" className="text-[#0f172a]">
                    City
                  </Label>
                  <Input
                    id="filter-city"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="e.g. Lahore"
                    className="border-[#e2e8f0] bg-white"
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-2 sm:pt-8">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-[#cbd5e1] text-[#1e40af] focus:ring-[#1e40af]"
                  />
                  <span className="text-sm text-[#334155]">Available only</span>
                </label>
                <button
                  type="button"
                  onClick={applyFilterPanel}
                  className="mt-3 w-full rounded-lg bg-[#1e40af] px-4 py-2 text-sm font-semibold text-white hover:opacity-95 sm:mt-0 sm:w-auto"
                >
                  Apply filters
                </button>
              </div>
            : null}
        </Container>
      </section>

      <section className="flex-1 bg-[#f8fafc] py-5">
        <Container className={SEARCH_MAX_WIDTH}>
          <p className="mb-4 text-sm text-[#64748b]">
            {loading
              ? "Loading…"
              : `${workers.length} worker${workers.length === 1 ? "" : "s"} found`}
            {queryString
              ? <span className="ml-2 text-xs text-[#94a3b8]">
                  (
                  <Link
                    href="/search"
                    className="underline hover:text-[#1e40af]"
                  >
                    clear filters
                  </Link>
                  )
                </span>
              : null}
          </p>

          {configError
            ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-medium">Database not connected</p>
                <p className="mt-1">{configError}</p>
                <p className="mt-2 text-xs">
                  Then run:{" "}
                  <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                    node --env-file=.env.local scripts/seed-workers.mjs
                  </code>
                </p>
              </div>
            : null}

          {fetchError
            ? <p className="text-sm text-[#b91c1c]" role="alert">
                {fetchError}
              </p>
            : null}

          {loading
            ? <div className="flex justify-center py-10">
                <Spinner className="h-8 w-8" />
              </div>
            : <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {workers.map((w) => (
                  <li key={w.id} className="flex min-h-0">
                    <WorkerCard w={w} />
                  </li>
                ))}
              </ul>}

          {!loading && !configError && workers.length === 0 && !fetchError
            ? <p className="rounded-xl border border-dashed border-[#cbd5e1] bg-white py-8 text-center text-sm text-[#64748b]">
                No workers match your filters. Try adjusting search or{" "}
                <Link
                  href="/search"
                  className="font-medium text-[#1e40af] hover:underline"
                >
                  reset
                </Link>
                .
              </p>
            : null}
        </Container>
      </section>
    </main>
  );
}
