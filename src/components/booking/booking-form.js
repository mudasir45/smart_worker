"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

function serviceLabel(service) {
  return service.charAt(0).toUpperCase() + service.slice(1);
}

export function BookingForm({ worker, initialServiceName, initialPricePkr }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const resolvedService = useMemo(() => {
    if (initialServiceName?.trim()) return initialServiceName.trim();
    const first = worker.services?.[0];
    return first?.name ?? `${serviceLabel(worker.service)} visit`;
  }, [initialServiceName, worker]);

  const resolvedPrice = useMemo(() => {
    if (
      initialPricePkr != null &&
      Number.isFinite(initialPricePkr) &&
      initialPricePkr >= 0
    ) {
      return Math.round(initialPricePkr);
    }
    const row = worker.services?.find((s) => s.name === resolvedService);
    if (row) return row.pricePkr;
    return 500 + worker.priceTier * 75;
  }, [initialPricePkr, worker, resolvedService]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const form = e.currentTarget;
    const fd = new FormData(form);

    const payload = {
      workerId: worker.id,
      serviceName: resolvedService,
      servicePricePkr: resolvedPrice,
      description: String(fd.get("description") ?? "").trim(),
      preferredDate: String(fd.get("preferredDate") ?? "").trim(),
      preferredTime: String(fd.get("preferredTime") ?? "").trim(),
      address: String(fd.get("address") ?? "").trim(),
      customerName: String(fd.get("customerName") ?? "").trim(),
      customerPhone: String(fd.get("customerPhone") ?? "").trim(),
      customerEmail: String(fd.get("customerEmail") ?? "").trim(),
    };

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Could not submit booking.",
        );
        setSubmitting(false);
        return;
      }
      setDone({
        bookingId: data.booking?.id,
        workerId: worker.id,
      });
      form.reset();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <main className="flex-1 bg-[#f8fafc] py-10">
        <Container className="max-w-2xl text-center">
          <div className="rounded-2xl border border-[#bbf7d0] bg-[#f0fdf4] p-8 shadow-sm">
            <p className="text-lg font-semibold text-[#166534]">
              Booking request sent
            </p>
            <p className="mt-2 text-sm text-[#15803d]">
              {worker.name} has been notified and can confirm or decline your
              request.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href={`/provider/${encodeURIComponent(done.workerId)}`}
                className="inline-flex items-center justify-center rounded-xl bg-[#1e40af] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95"
              >
                Provider inbox (demo)
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center justify-center rounded-xl border border-[#e2e8f0] bg-white px-5 py-2.5 text-sm font-semibold text-[#0f172a] hover:bg-[#f8fafc]"
              >
                Back to search
              </Link>
            </div>
          </div>
        </Container>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#f8fafc] pb-12 pt-8">
      <Container className="max-w-2xl">
        <h1 className="text-center text-2xl font-bold tracking-tight text-[#0f172a] sm:text-3xl">
          Confirm your booking
        </h1>
        <p className="mt-2 text-center text-sm text-[#64748b]">
          Add job details. The worker will get a notification to accept or
          decline.
        </p>

        <section className="mt-8 rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-[#64748b]">
            Selected worker
          </h2>
          <h3 className="mt-2 text-xl font-bold text-[#0f172a]">
            {worker.name}
          </h3>
          <p className="mt-1 text-sm text-[#64748b]">
            {serviceLabel(worker.service)} · {worker.city}
          </p>
          <p className="mt-2 text-sm">
            <span className="text-[#64748b]">Service: </span>
            <span className="font-medium text-[#0f172a]">
              {resolvedService}
            </span>
          </p>
        </section>

        <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#0f172a]">Job details</h2>

            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description" className="text-[#0f172a]">
                  Service description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  required
                  rows={4}
                  placeholder="Describe the work needed..."
                  className="border-[#e2e8f0] bg-white"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="preferredDate" className="text-[#0f172a]">
                    Preferred date
                  </Label>
                  <Input
                    id="preferredDate"
                    name="preferredDate"
                    type="date"
                    required
                    className="border-[#e2e8f0] bg-white"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="preferredTime" className="text-[#0f172a]">
                    Preferred time
                  </Label>
                  <Input
                    id="preferredTime"
                    name="preferredTime"
                    type="time"
                    required
                    className="border-[#e2e8f0] bg-white"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className="text-[#0f172a]">
                  Address
                </Label>
                <Input
                  id="address"
                  name="address"
                  required
                  autoComplete="street-address"
                  placeholder="Enter your full address..."
                  className="border-[#e2e8f0] bg-white"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#0f172a]">Your contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="customerName" className="text-[#0f172a]">
                  Full name
                </Label>
                <Input
                  id="customerName"
                  name="customerName"
                  required
                  autoComplete="name"
                  className="border-[#e2e8f0] bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerPhone" className="text-[#0f172a]">
                  Phone
                </Label>
                <Input
                  id="customerPhone"
                  name="customerPhone"
                  type="tel"
                  required
                  autoComplete="tel"
                  className="border-[#e2e8f0] bg-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="customerEmail" className="text-[#0f172a]">
                  Email (optional)
                </Label>
                <Input
                  id="customerEmail"
                  name="customerEmail"
                  type="email"
                  autoComplete="email"
                  className="border-[#e2e8f0] bg-white"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#f97316]/30 bg-orange-50/80 p-6">
            <h3 className="text-base font-bold text-[#0f172a]">
              Price estimate
            </h3>
            <p className="mt-2 text-2xl font-bold text-[#f97316]">
              PKR {resolvedPrice.toLocaleString("en-PK")}
            </p>
            <p className="mt-2 text-sm text-[#64748b]">
              Final price may vary after the worker reviews the job. They will
              respond to your request in the app.
            </p>
          </section>

          {error
            ? <p className="text-sm text-[#b91c1c]" role="alert">
                {error}
              </p>
            : null}

          <div className="flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={submitting}
              className={cn(
                "min-h-11 flex-1 bg-[#f97316] text-white hover:opacity-95 sm:flex-none sm:px-10",
                submitting && "opacity-70",
              )}
            >
              {submitting ? "Submitting…" : "Confirm booking"}
            </Button>
            <button
              type="button"
              className="rounded-md text-sm font-medium text-[#1e40af] underline-offset-4 hover:underline"
              onClick={() => router.back()}
            >
              Cancel
            </button>
          </div>
        </form>
      </Container>
    </main>
  );
}
