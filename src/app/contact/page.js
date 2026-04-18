import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { Container } from "@/components/ui/container";
import { getWorkerAreaNav } from "@/lib/worker-area-nav";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with WorkerBook for support, partnerships, or questions about booking skilled workers in Pakistan.",
};

function MailIcon() {
  return (
    <svg
      className="h-6 w-6 text-[#1e40af]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <title>Email</title>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      className="h-6 w-6 text-[#1e40af]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <title>Hours</title>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 6v6l4 2" />
    </svg>
  );
}

function MapIcon() {
  return (
    <svg
      className="h-6 w-6 text-[#1e40af]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <title>Location</title>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export default async function ContactPage() {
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
              <li className="font-medium text-white">Contact</li>
            </ol>
          </nav>
          <div className="mx-auto mt-6 max-w-3xl text-center sm:mt-8">
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
              Get in <span className="text-[#fb923c]">Touch</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-pretty text-base text-blue-100 sm:text-lg">
              Questions about WorkerBook, support, or partnerships? Send us a
              message—we typically reply within one business day.
            </p>
          </div>
        </Container>
      </section>

      <section className="border-b border-border bg-white py-14 sm:py-20">
        <Container>
          <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-5 lg:gap-12">
            <div className="space-y-6 lg:col-span-2">
              <h2 className="text-lg font-semibold text-[#0f172a]">
                Contact details
              </h2>
              <ul className="space-y-4">
                <li className="flex gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <span className="shrink-0 rounded-lg bg-white p-2 shadow-sm">
                    <MailIcon />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#0f172a]">Email</p>
                    <a
                      href="mailto:support@workerbook.app"
                      className="text-sm text-[#1e40af] hover:underline"
                    >
                      support@workerbook.app
                    </a>
                  </div>
                </li>
                <li className="flex gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <span className="shrink-0 rounded-lg bg-white p-2 shadow-sm">
                    <ClockIcon />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#0f172a]">Hours</p>
                    <p className="text-sm text-[#64748b]">
                      Monday–Saturday, 9:00–18:00 PKT
                    </p>
                  </div>
                </li>
                <li className="flex gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                  <span className="shrink-0 rounded-lg bg-white p-2 shadow-sm">
                    <MapIcon />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-[#0f172a]">
                      Service area
                    </p>
                    <p className="text-sm text-[#64748b]">
                      Pakistan — major cities and growing
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6 shadow-sm sm:p-8 lg:col-span-3">
              <h2 className="text-lg font-semibold text-[#0f172a]">
                Send a message
              </h2>
              <p className="mt-1 text-sm text-[#64748b]">
                Fill out the form and we&apos;ll get back to you by email.
              </p>
              <div className="mt-6">
                <ContactForm />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-[#f8fafc] py-14 sm:py-16">
        <Container className="text-center">
          <h2 className="text-2xl font-bold text-[#0f172a] sm:text-3xl">
            Ready to find a worker?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[#64748b]">
            Browse verified workers by trade and location, or join the platform
            if you offer services.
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
