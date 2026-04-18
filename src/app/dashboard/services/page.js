import { redirect } from "next/navigation";
import { ProvideServiceForm } from "@/components/provider/provide-service-form";
import { getSession } from "@/lib/auth";
import { getCachedProviderDashboardWorker } from "@/lib/get-worker";

export const metadata = {
  title: "Services & profile",
};

export default async function DashboardServicesPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/dashboard/services");
  }

  const providerWorker = await getCachedProviderDashboardWorker(
    session.user.id,
  );
  if (!providerWorker) {
    redirect("/join");
  }

  return <ProvideServiceForm fromDashboard afterSaveRedirect="/dashboard" />;
}
