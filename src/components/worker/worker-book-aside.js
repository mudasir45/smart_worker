"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

/** @param {{ workerId: string; services: { name: string; pricePkr: number }[]; priceTier: number }} props */
export function WorkerBookAside({ workerId, services, priceTier }) {
  const options = useMemo(() => {
    if (services?.length) return services;
    const base = 500 + priceTier * 75;
    return [{ name: "Standard visit (1 hr)", pricePkr: base }];
  }, [services, priceTier]);

  const [selected, setSelected] = useState(options[0]?.name ?? "");

  const selectedOption = options.find((o) => o.name === selected) ?? options[0];
  const bookingHref =
    selectedOption != null
      ? `/booking?worker=${encodeURIComponent(workerId)}&service=${encodeURIComponent(selectedOption.name)}&pricePkr=${selectedOption.pricePkr}`
      : `/booking?worker=${encodeURIComponent(workerId)}`;

  return (
    <aside className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm lg:sticky lg:top-24">
      <h2 className="text-lg font-bold text-[#0f172a]">Book This Worker</h2>
      <p className="mt-1 text-sm text-[#64748b]">
        Choose a service and continue to confirm your booking.
      </p>

      <div className="mt-4 space-y-2">
        <Label htmlFor="book-service" className="text-[#0f172a]">
          Service type
        </Label>
        <Select
          id="book-service"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="w-full border-[#e2e8f0] bg-white"
        >
          {options.map((s) => (
            <option key={s.name} value={s.name}>
              {s.name} — PKR {s.pricePkr.toLocaleString("en-PK")}
            </option>
          ))}
        </Select>
      </div>

      <p className="mt-3 text-xs text-[#64748b]">Minimum 1 hour</p>

      <Link
        href={bookingHref}
        className="mt-5 flex w-full items-center justify-center rounded-xl bg-[#f97316] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
      >
        Book Now
      </Link>
      <p className="mt-4 text-center">
        <Link
          href={`/provider/${encodeURIComponent(workerId)}`}
          className="text-xs font-medium text-[#1e40af] hover:underline"
        >
          Manage booking requests (provider)
        </Link>
      </p>
    </aside>
  );
}
