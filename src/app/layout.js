import { Geist, Geist_Mono } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { getSession } from "@/lib/auth";
import { getCachedProviderDashboardWorker } from "@/lib/get-worker";
import "./globals.css";

/** Nav must reflect current session + worker profile on every request (login / register). */
export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "WorkerBook",
    template: "%s · WorkerBook",
  },
  description:
    "Connect with verified electricians, plumbers, carpenters, and mechanics across Pakistan — book instantly, track in real-time.",
};

export default async function RootLayout({ children }) {
  const session = await getSession();
  /** Same worker payload as `/dashboard` (≥1 priced service) → show provider nav + Dashboard link. */
  const providerWorker = session?.user?.id
    ? await getCachedProviderDashboardWorker(session.user.id)
    : null;
  const isServiceProvider = Boolean(providerWorker);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-background text-foreground"
      >
        <SiteHeader
          user={session?.user ?? null}
          isServiceProvider={isServiceProvider}
        />
        <div className="flex flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
