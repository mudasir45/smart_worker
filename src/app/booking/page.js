import { redirect } from "next/navigation";
import { BookingForm } from "@/components/booking/booking-form";
import { getSession } from "@/lib/auth";
import { getWorkerById } from "@/lib/get-worker";

export const metadata = {
  title: "Confirm booking",
  description:
    "Confirm your WorkerBook job request and notify your selected worker.",
};

export default async function BookingPage({ searchParams }) {
  const sp = await searchParams;
  const workerId = typeof sp.worker === "string" ? sp.worker.trim() : "";

  const session = await getSession();
  if (!session) {
    if (!workerId) {
      redirect("/search");
    }
    const nextQs = new URLSearchParams();
    nextQs.set("worker", workerId);
    const svc = typeof sp.service === "string" ? sp.service : "";
    if (svc) nextQs.set("service", svc);
    const pr = sp.pricePkr;
    if (typeof pr === "string" && pr !== "") nextQs.set("pricePkr", pr);
    redirect(`/login?next=${encodeURIComponent(`/booking?${nextQs}`)}`);
  }

  if (!workerId) {
    redirect("/search");
  }

  const worker = await getWorkerById(workerId);
  if (!worker) {
    redirect("/search");
  }

  const service =
    typeof sp.service === "string" ? decodeURIComponent(sp.service) : "";
  const priceRaw = sp.pricePkr;
  let initialPricePkr = null;
  if (typeof priceRaw === "string" && priceRaw !== "") {
    const n = Number(priceRaw);
    if (Number.isFinite(n) && n >= 0) initialPricePkr = Math.round(n);
  }

  return (
    <BookingForm
      worker={worker}
      initialServiceName={service}
      initialPricePkr={initialPricePkr}
    />
  );
}
