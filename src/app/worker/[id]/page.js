import { notFound } from "next/navigation";
import { WorkerProfile } from "@/components/worker/worker-profile";
import { getWorkerById } from "@/lib/get-worker";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const worker = await getWorkerById(id);
  if (!worker) {
    return { title: "Worker not found · WorkerBook" };
  }
  const desc =
    worker.about?.trim().slice(0, 155) ||
    `${serviceTitle(worker.service)} in ${worker.city} on WorkerBook.`;
  return {
    title: `${worker.name} · WorkerBook`,
    description: desc,
  };
}

function serviceTitle(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default async function WorkerPage({ params }) {
  const { id } = await params;
  const worker = await getWorkerById(id);
  if (!worker) notFound();
  return <WorkerProfile worker={worker} />;
}
