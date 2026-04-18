import Link from "next/link";
import { Container } from "@/components/ui/container";

/**
 * Login / signup shell: fixed light appearance, ignores system dark/light theme.
 */
export function AuthPageLayout({ title, subtitle, children }) {
  return (
    <main className="auth-page relative flex min-h-[calc(100vh-3.5rem)] flex-1 flex-col sm:min-h-[calc(100vh-4rem)]">
      <div
        className="pointer-events-none absolute inset-0 bg-[#eef2ff]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#bfdbfe]/60 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 translate-x-1/4 translate-y-1/4 rounded-full bg-[#fed7aa]/50 blur-3xl"
        aria-hidden
      />

      <Container className="relative z-[1] flex flex-1 flex-col items-center justify-center py-10 sm:py-14">
        <div className="auth-form-context w-full max-w-[420px] rounded-2xl border border-slate-200/90 bg-white p-7 shadow-[0_22px_60px_-18px_rgba(15,23,42,0.18)] sm:p-9">
          <div className="mb-8 text-center">
            <Link
              href="/"
              aria-label="WorkerBook home"
              className="inline-flex items-center justify-center gap-2 rounded-xl text-[#0f172a] outline-offset-4 transition-opacity hover:opacity-90"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1e40af] text-white shadow-sm">
                <svg
                  aria-hidden
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <title>Wrench</title>
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
              </span>
              <span className="text-left text-lg font-bold tracking-tight">
                <span className="text-[#0f172a]">Worker</span>
                <span className="text-[#ea580c]">Book</span>
              </span>
            </Link>
            <h1 className="mt-6 text-2xl font-bold tracking-tight text-[#0f172a] sm:text-[1.65rem]">
              {title}
            </h1>
            {subtitle
              ? <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
                  {subtitle}
                </p>
              : null}
          </div>

          {children}
        </div>

        <p className="mt-8 text-center text-sm text-[#64748b]">
          <Link
            href="/"
            className="font-medium text-[#1e40af] underline-offset-4 hover:underline"
          >
            ← Back to home
          </Link>
        </p>
      </Container>
    </main>
  );
}
