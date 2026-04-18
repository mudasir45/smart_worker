import { notFound } from "next/navigation";
import { ProviderDashboard } from "@/components/provider/provider-dashboard";
import { getWorkerById } from "@/lib/get-worker";

export async function generateMetadata({ params }) {
  const { workerId } = await params;
  const worker = await getWorkerById(workerId);
  if (!worker) return { title: "Provider inbox" };
  return {
    title: `Inbox · ${worker.name}`,
    description: `Manage booking requests for ${worker.name} on WorkerBook.`,
  };
}

export default async function ProviderPage({ params }) {
  const { workerId } = await params;
  const worker = await getWorkerById(workerId);
  if (!worker) notFound();
  return <ProviderDashboard worker={worker} />;
}
