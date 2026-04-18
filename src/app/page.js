import Link from "next/link";
import { Button, Container } from "@/components/ui";
import { howItWorksSteps } from "@/lib/how-it-works-data";
import { getWorkerAreaNav } from "@/lib/worker-area-nav";

/** Native controls + static classes avoid client `Input`/`Select` hydration mismatches in the RSC hero. */
const heroFieldClass =
  "flex h-11 w-full min-w-0 rounded-md border-0 bg-white px-3 py-2 text-sm text-[#0f172a] shadow-none disabled:cursor-not-allowed disabled:opacity-50";
const heroInputClass = `${heroFieldClass} placeholder:text-[#64748b]`;

const services = [
  {
    title: "Electrician",
    description: "Wiring, fixtures, and safe electrical repairs.",
    icon: <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />,
  },
  {
    title: "Plumber",
    description: "Leaks, pipes, and installations done right.",
    icon: (
      <>
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        <path d="M12 2v6M9 8h6" />
      </>
    ),
  },
  {
    title: "Carpenter",
    description: "Woodwork, doors, and custom fittings.",
    icon: (
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    ),
  },
  {
    title: "Mechanic",
    description: "Diagnostics, repairs, and on-site help.",
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
      </>
    ),
  },
];

const reviews = [
  {
    quote:
      "Found an excellent electrician within minutes. Professional service and fair pricing!",
    name: "Ahmed Khan",
    city: "Lahore",
  },
  {
    quote:
      "The plumber arrived on time and fixed everything. Love the real-time tracking feature!",
    name: "Fatima Ali",
    city: "Karachi",
  },
  {
    quote:
      "Best platform for finding skilled workers. The booking process is so smooth.",
    name: "Hassan Raza",
    city: "Islamabad",
  },
];

function ServiceIcon({ children, title }) {
  return (
    <svg
      className="h-8 w-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <title>{title}</title>
      {children}
    </svg>
  );
}

export default async function Home() {
  const { href: workerAreaHref, hasWorkerProfile } = await getWorkerAreaNav();

  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1e3a8a] via-[#1e40af] to-[#172554] pb-16 pt-10 text-white sm:pb-20 sm:pt-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.12) 0%, transparent 45%), radial-gradient(circle at 80% 60%, rgba(249,115,22,0.15) 0%, transparent 40%)",
          }}
        />
        <Container className="relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              Find Trusted Skilled Workers{" "}
              <span className="text-[#fb923c]">Near You</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base text-blue-100 sm:text-lg">
              Connect with verified electricians, plumbers, carpenters, and
              mechanics across Pakistan — book instantly, track in real-time.
            </p>
          </div>

          <form
            className="mx-auto mt-8 max-w-4xl"
            action="/search"
            method="get"
          >
            <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#1e3a8a]/60 p-3 shadow-lg backdrop-blur-sm sm:flex-row sm:items-stretch">
              <div className="min-w-0 flex-1">
                <label htmlFor="service" className="sr-only">
                  Select Service
                </label>
                <select
                  id="service"
                  name="service"
                  defaultValue=""
                  className={heroFieldClass}
                >
                  <option value="" disabled>
                    Select Service
                  </option>
                  <option value="electrician">Electrician</option>
                  <option value="plumber">Plumber</option>
                  <option value="carpenter">Carpenter</option>
                  <option value="mechanic">Mechanic</option>
                </select>
              </div>
              <div className="min-w-0 flex-1">
                <label htmlFor="city" className="sr-only">
                  Location
                </label>
                <input
                  id="city"
                  name="city"
                  type="text"
                  placeholder="Enter your location..."
                  autoComplete="address-level2"
                  className={heroInputClass}
                />
              </div>
              <Button
                type="submit"
                className="h-11 shrink-0 gap-2 bg-[#f97316] px-6 text-white hover:opacity-95 sm:min-w-[140px]"
              >
                <svg
                  className="h-4 w-4"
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
                Search
              </Button>
            </div>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {["Electrician", "Plumber", "Carpenter", "Mechanic"].map(
              (label) => (
                <Link
                  key={label}
                  href={`/search?service=${label.toLowerCase()}`}
                  className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  {label}
                </Link>
              ),
            )}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              href={workerAreaHref}
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#1e40af] shadow-md transition-opacity hover:opacity-95"
            >
              {hasWorkerProfile ? "Go to dashboard" : "Join WorkerBook Today"}
            </Link>
          </div>
        </Container>
      </section>

      <section
        id="how-it-works"
        className="border-b border-border bg-[#f8fafc] py-16"
      >
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-[#64748b]">
              Book a skilled worker in three easy steps
            </p>
            <p className="mt-4">
              <Link
                href="/how-it-works"
                className="text-sm font-semibold text-[#1e40af] hover:underline"
              >
                See the full guide →
              </Link>
            </p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {howItWorksSteps.map((step, i) => (
              <div
                key={step.title}
                className="relative rounded-xl border border-border bg-white p-6 text-center shadow-sm"
              >
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#eff6ff] text-lg font-bold text-[#1e40af]">
                  {i + 1}
                </div>
                <h3 className="text-lg font-semibold text-[#0f172a]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="services" className="py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
              Our Services
            </h2>
            <p className="mt-2 text-[#64748b]">
              Professional skilled workers at your doorstep
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((s) => (
              <div
                key={s.title}
                className="flex flex-col rounded-xl border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="mb-4 text-[#1e40af]">
                  <ServiceIcon title={s.title}>{s.icon}</ServiceIcon>
                </div>
                <h3 className="text-lg font-semibold text-[#0f172a]">
                  {s.title}
                </h3>
                <p className="mt-2 flex-1 text-sm text-[#64748b]">
                  {s.description}
                </p>
                <Link
                  href={`/search?service=${s.title.toLowerCase()}`}
                  className="mt-4 text-sm font-medium text-[#f97316] hover:underline"
                >
                  Find {s.title}s
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section
        id="reviews"
        className="border-y border-border bg-[#f8fafc] py-16"
      >
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
              What Our Customers Say
            </h2>
            <p className="mt-2 text-[#64748b]">
              Real reviews from verified customers
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {reviews.map((r) => (
              <blockquote
                key={r.name}
                className="flex flex-col rounded-xl border border-border bg-white p-6 shadow-sm"
              >
                <p className="text-[#334155]">
                  <span className="text-[#f97316]">&ldquo;</span>
                  {r.quote}
                  <span className="text-[#f97316]">&rdquo;</span>
                </p>
                <footer className="mt-4 border-t border-border pt-4">
                  <p className="font-semibold text-[#0f172a]">{r.name}</p>
                  <p className="text-sm text-[#64748b]">{r.city}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </Container>
      </section>

      <section className="bg-gradient-to-r from-[#1e3a8a] to-[#1e40af] py-16 text-white">
        <Container className="text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Are You a Skilled Worker?
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-blue-100">
            Join thousands of workers earning more. Register today and start
            getting job requests.
          </p>
          <Link
            href={workerAreaHref}
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-[#f97316] px-8 py-3 text-sm font-semibold text-white shadow-lg transition-opacity hover:opacity-95"
          >
            {hasWorkerProfile ? "Dashboard" : "Join as Worker"}
          </Link>
          <p className="mx-auto mt-8 max-w-xl text-sm text-blue-200">
            Connecting you with trusted skilled workers across Pakistan. Quality
            service, guaranteed.
          </p>
        </Container>
      </section>

      <footer className="border-t border-border bg-[#0f172a] py-12 text-[#94a3b8]">
        <Container>
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-white">
                Quick Links
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                <li>
                  <Link href="/" className="hover:text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/how-it-works" className="hover:text-white">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link href="/search" className="hover:text-white">
                    Find Workers
                  </Link>
                </li>
                <li>
                  <Link href={workerAreaHref} className="hover:text-white">
                    {hasWorkerProfile ? "Dashboard" : "Join as Worker"}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white">
                    Login
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-white">
                Services
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {["Electrician", "Plumber", "Carpenter", "Mechanic"].map(
                  (s) => (
                    <li key={s}>
                      <Link
                        href={`/search?service=${s.toLowerCase()}`}
                        className="hover:text-white"
                      >
                        {s}
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-white">
                Contact
              </p>
              <p className="mt-4 text-sm leading-relaxed">
                <Link href="/contact" className="hover:text-white">
                  Reach our team
                </Link>{" "}
                for support, partnerships, or general questions.
              </p>
            </div>
            <div className="flex flex-col justify-end sm:col-span-2 lg:col-span-1">
              <p className="text-xs leading-relaxed text-[#64748b] lg:text-right">
                © {new Date().getFullYear()} WorkerBook. All rights reserved.{" "}
                <Link href="/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
                {" · "}
                <Link href="/terms" className="hover:text-white">
                  Terms of Service
                </Link>
              </p>
            </div>
          </div>
        </Container>
      </footer>
    </main>
  );
}
