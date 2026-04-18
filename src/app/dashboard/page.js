import { redirect } from "next/navigation";
import { ProviderDashboard } from "@/components/provider/provider-dashboard";
import { getSession } from "@/lib/auth";
import { getCachedProviderDashboardWorker } from "@/lib/get-worker";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/dashboard");
  }

  const worker = await getCachedProviderDashboardWorker(session.user.id);
  if (!worker) {
    redirect("/join");
  }

  return <ProviderDashboard worker={worker} />;
}
