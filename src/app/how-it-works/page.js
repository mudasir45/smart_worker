import Link from "next/link";
import { Container } from "@/components/ui/container";
import { howItWorksSteps } from "@/lib/how-it-works-data";
import { getWorkerAreaNav } from "@/lib/worker-area-nav";

export const metadata = {
  title: "How It Works",
  description:
    "Book a skilled worker in three steps: search, book with an estimate, and track in real time on WorkerBook.",
};

function StepIcon({ step, className }) {
  const common = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (step === 0) {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Search</title>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </svg>
    );
  }
  if (step === 1) {
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <title>Calendar</title>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <title>Map pin</title>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export default async function HowItWorksPage() {
  const { href: workerAreaHref, hasWorkerProfile } = await getWorkerAreaNav();

  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden bg-gradient-to-b from-[#1e3a8a] via-[#1e40af] to-[#172554] pb-12 pt-10 text-white sm:pb-16 sm:pt-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.12) 0%, transparent 45%), radial-gradient(circle at 80% 60%, rgba(249,115,22,0.15) 0%, transparent 40%)",
          }}
        />
        <Container className="relative z-10">
          <nav className="text-sm text-blue-200" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="font-medium text-white">How it works</li>
            </ol>
          </nav>
          <div className="mx-auto mt-6 max-w-3xl text-center sm:mt-8">
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              How It <span className="text-[#fb923c]">Works</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base text-blue-100 sm:text-lg">
              Book a skilled worker in three easy steps—from search to arrival
              at your door.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-border bg-white py-14 sm:py-20">
        <Container>
          <div className="mx-auto max-w-3xl">
            <ol className="relative space-y-0">
              {howItWorksSteps.map((step, i) => (
                <li
                  key={step.title}
                  className="relative flex gap-6 pb-12 last:pb-0 sm:gap-8"
                >
                  {i < howItWorksSteps.length - 1
                    ? <div
                        className="absolute left-[1.375rem] top-14 hidden h-[calc(100%-0.5rem)] w-0.5 bg-gradient-to-b from-[#1e40af] to-[#bfdbfe] sm:block"
                        aria-hidden
                      />
                    : null}
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1e40af] text-white shadow-md sm:h-14 sm:w-14">
                    <StepIcon step={i} className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-sm font-semibold uppercase tracking-wide text-[#f97316]">
                      Step {i + 1}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#0f172a] sm:text-2xl">
                      {step.title}
                    </h2>
                    <p className="mt-2 text-[#64748b]">{step.body}</p>
                    <ul className="mt-4 space-y-2 border-l-2 border-[#e2e8f0] pl-4">
                      {step.details.map((line) => (
                        <li
                          key={line}
                          className="text-sm leading-relaxed text-[#334155]"
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <section className="bg-[#f8fafc] py-14 sm:py-16">
        <Container className="text-center">
          <h2 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
            Ready to book?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[#64748b]">
            Find a verified worker in your area, or join the platform if you
            offer skilled services.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              href="/search"
              className="inline-flex min-w-[200px] items-center justify-center rounded-lg bg-[#f97316] px-8 py-3 text-sm font-semibold text-white shadow-md transition-opacity hover:opacity-95"
            >
              Find workers
            </Link>
            <Link
              href={workerAreaHref}
              className="inline-flex min-w-[200px] items-center justify-center rounded-lg border-2 border-[#1e40af] bg-white px-8 py-3 text-sm font-semibold text-[#1e40af] transition-colors hover:bg-[#eff6ff]"
            >
              {hasWorkerProfile ? "Dashboard" : "Join as a worker"}
            </Link>
          </div>
          <p className="mt-8 text-sm text-[#64748b]">
            <Link
              href="/"
              className="font-medium text-[#1e40af] hover:underline"
            >
              ← Back to home
            </Link>
          </p>
        </Container>
      </section>
    </main>
  );
}
