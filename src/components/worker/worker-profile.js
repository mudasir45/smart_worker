import Link from "next/link";
import { Container } from "@/components/ui/container";
import { WorkerBookAside } from "@/components/worker/worker-book-aside";

function serviceLabel(service) {
  return service.charAt(0).toUpperCase() + service.slice(1);
}

function ServiceGlyph({ service }) {
  const common = {
    className: "h-4 w-4 shrink-0 text-[#64748b]",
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
        <title>Trade</title>
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  }
  if (service === "plumber") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Trade</title>
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    );
  }
  if (service === "carpenter") {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Trade</title>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <title>Trade</title>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0 text-[#64748b]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <title>Location</title>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function AvatarPlaceholder() {
  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#e2e8f0] text-[#64748b] sm:h-24 sm:w-24">
      <svg
        className="h-12 w-12"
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

function StarRating({ value }) {
  const rounded = Math.round(Number(value));
  return (
    <span
      role="img"
      className="inline-flex items-center gap-0.5"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`h-3.5 w-3.5 ${star <= rounded ? "text-[#f97316]" : "text-[#e2e8f0]"}`}
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden
        >
          <title>Star</title>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  );
}

export function WorkerProfile({ worker }) {
  const hasAbout = worker.about?.trim().length > 0;

  return (
    <main className="flex-1 bg-[#f8fafc] pb-12 pt-6 sm:pt-8">
      <Container className="max-w-7xl">
        <nav className="mb-6 text-sm text-[#64748b]" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#1e40af]">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/search" className="hover:text-[#1e40af]">
                Find Workers
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li className="font-medium text-[#0f172a]">{worker.name}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <AvatarPlaceholder />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
                      {worker.name}
                    </h1>
                    {worker.available
                      ? <span className="inline-flex rounded-full bg-[#22c55e] px-3 py-0.5 text-xs font-semibold text-white">
                          Available
                        </span>
                      : <span className="inline-flex rounded-full bg-sky-100 px-3 py-0.5 text-xs font-semibold text-sky-800">
                          Busy
                        </span>}
                  </div>
                  <div className="mt-3 flex flex-col gap-2 text-sm text-[#64748b] sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                    <span className="inline-flex items-center gap-2">
                      <ServiceGlyph service={worker.service} />
                      {serviceLabel(worker.service)}
                    </span>
                    <span
                      className="hidden sm:inline text-[#cbd5e1]"
                      aria-hidden
                    >
                      |
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPinIcon />
                      {worker.city}, {worker.distanceKm.toFixed(1)} km away
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <StarRating value={worker.rating} />
                    <div>
                      <p className="text-sm text-[#64748b]">
                        <span className="font-semibold text-[#0f172a]">
                          {worker.rating.toFixed(1)}
                        </span>{" "}
                        / 5 overall
                      </p>
                      <p className="text-xs text-[#94a3b8]">
                        {(worker.ratingReviewCount ?? 0) > 0
                          ? `Average of ${worker.ratingReviewCount} review${worker.ratingReviewCount === 1 ? "" : "s"} stored in the database`
                          : "Directory aggregate score (no review ratings yet)"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0f172a]">About</h2>
              {hasAbout
                ? <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-[#334155]">
                    {worker.about}
                  </p>
                : <p className="mt-3 text-sm text-[#94a3b8]">
                    No bio has been added for this worker yet.
                  </p>}
            </section>

            <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0f172a]">
                Services &amp; pricing
              </h2>
              {worker.services?.length
                ? <div className="mt-4 overflow-hidden rounded-xl border border-[#e2e8f0]">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#f8fafc] text-xs font-semibold uppercase tracking-wide text-[#64748b]">
                        <tr>
                          <th className="px-4 py-3">Service</th>
                          <th className="px-4 py-3 text-right">Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e2e8f0]">
                        {worker.services.map((row) => (
                          <tr key={row.name} className="bg-white">
                            <td className="px-4 py-3 font-medium text-[#0f172a]">
                              {row.name}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-[#0f172a]">
                              PKR {row.pricePkr.toLocaleString("en-PK")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                : <p className="mt-3 text-sm text-[#94a3b8]">
                    Service pricing will appear here once listed.
                  </p>}
            </section>

            <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0f172a]">Reviews</h2>
              {worker.reviews?.length
                ? <ul className="mt-4 space-y-4">
                    {worker.reviews.map((r, idx) => (
                      <li
                        key={`${r.author}-${idx}`}
                        className="border-b border-[#f1f5f9] pb-4 last:border-0 last:pb-0"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <StarRating value={r.rating} />
                          <span className="text-xs font-medium text-[#64748b]">
                            {r.author}
                          </span>
                        </div>
                        <blockquote className="mt-2 text-[15px] leading-relaxed text-[#334155]">
                          “{r.text}”
                        </blockquote>
                      </li>
                    ))}
                  </ul>
                : <p className="mt-3 text-sm text-[#94a3b8]">
                    No reviews yet.
                  </p>}
            </section>
          </div>

          <div className="lg:col-span-1">
            <WorkerBookAside
              workerId={worker.id}
              services={worker.services}
              priceTier={worker.priceTier}
            />
          </div>
        </div>
      </Container>
    </main>
  );
}
