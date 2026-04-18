"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { WORKER_SERVICES } from "@/lib/worker-services";

/** White fields (ignore theme `bg-background` / gray fills). */
const fieldSurface =
  "border-slate-200 bg-white text-[#0f172a] shadow-none placeholder:text-slate-400 focus-visible:border-[#1e40af] focus-visible:ring-2 focus-visible:ring-[#3b82f6]/25";

const PRICE_TIERS = [
  { value: "1", label: "1 — Budget" },
  { value: "2", label: "2" },
  { value: "3", label: "3 — Mid" },
  { value: "4", label: "4" },
  { value: "5", label: "5 — Premium" },
];

/**
 * @param {{
 *   joinMode?: boolean;
 *   fromDashboard?: boolean;
 *   afterSaveRedirect?: string;
 * }} props
 * `joinMode`: `/join` flow. `fromDashboard`: edit profile from provider area.
 */
export function ProvideServiceForm({
  joinMode = false,
  fromDashboard = false,
  afterSaveRedirect,
}) {
  const router = useRouter();
  const rowIdRef = useRef(0);

  function createEmptyRow() {
    rowIdRef.current += 1;
    return { id: `svc-${rowIdRef.current}`, name: "", pricePkr: "" };
  }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  /** On `/join`, visitor without a session: show form only (no redirect to login). */
  const [guestOnJoin, setGuestOnJoin] = useState(false);

  const [name, setName] = useState("");
  const [service, setService] = useState(WORKER_SERVICES[0]);
  const [city, setCity] = useState("");
  const [priceTier, setPriceTier] = useState("3");
  const [about, setAbout] = useState("");
  const [rows, setRows] = useState(() => [createEmptyRow(), createEmptyRow()]);

  const load = useCallback(async () => {
    setError("");
    try {
      const res = await fetch("/api/provider/register", { cache: "no-store" });
      if (res.status === 401) {
        if (joinMode) {
          setGuestOnJoin(true);
          setLoading(false);
          return;
        }
        router.replace("/login");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Could not load profile.",
        );
        setLoading(false);
        return;
      }
      const w = data.worker;
      if (w) {
        setName(w.name ?? "");
        setService(
          WORKER_SERVICES.includes(w.service) ? w.service : WORKER_SERVICES[0],
        );
        setCity(w.city ?? "");
        setPriceTier(String(w.priceTier ?? 3));
        setAbout(w.about ?? "");
        const sv = Array.isArray(w.services) ? w.services : [];
        if (sv.length > 0) {
          setRows(
            sv.map((s) => {
              rowIdRef.current += 1;
              return {
                id: `svc-${rowIdRef.current}`,
                name: s.name ?? "",
                pricePkr: s.pricePkr != null ? String(s.pricePkr) : "",
              };
            }),
          );
        }
      }
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }, [router, joinMode]);

  useEffect(() => {
    load();
  }, [load]);

  function setRow(id, field, value) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    );
  }

  function addRow() {
    setRows((prev) => [...prev, createEmptyRow()]);
  }

  function removeRow(id) {
    setRows((prev) =>
      prev.length <= 1 ? prev : prev.filter((r) => r.id !== id),
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (joinMode && guestOnJoin) {
      setError(
        "Sign in to save. Use Log in in the site header, then return to this page.",
      );
      return;
    }
    setSaving(true);

    const services = rows
      .map((r) => ({
        name: r.name.trim(),
        pricePkr: Number(String(r.pricePkr).replace(/,/g, "")),
      }))
      .filter((r) => r.name && Number.isFinite(r.pricePkr));

    try {
      const res = await fetch("/api/provider/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          service,
          city: city.trim(),
          priceTier: Number(priceTier),
          about: about.trim(),
          services,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Could not save profile.",
        );
        setSaving(false);
        return;
      }

      const destination =
        typeof afterSaveRedirect === "string" &&
        afterSaveRedirect.startsWith("/") &&
        !afterSaveRedirect.startsWith("//")
          ? afterSaveRedirect
          : joinMode
            ? "/"
            : "/";

      setSuccess(
        fromDashboard
          ? "Saved. Returning to dashboard…"
          : joinMode
            ? "Saved. Redirecting to home…"
            : "Saved.",
      );
      /** Full navigation so `Set-Cookie` (wb_provider) and DB are visible before root layout runs — fixes header still showing seeker nav. */
      window.location.assign(destination);
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center py-24">
        <Spinner className="h-8 w-8 text-[#1e40af]" />
      </div>
    );
  }

  return (
    <main className="flex-1 bg-[#f8fafc] pb-16 pt-8">
      <Container className="max-w-2xl">
        <nav className="mb-6 text-sm text-[#64748b]" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-[#1e40af]">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            {joinMode
              ? <>
                  <li>
                    <Link href="/join" className="hover:text-[#1e40af]">
                      Join as Worker
                    </Link>
                  </li>
                  <li aria-hidden>/</li>
                  <li className="font-medium text-[#0f172a]">Register</li>
                </>
              : fromDashboard
                ? <>
                    <li>
                      <Link href="/dashboard" className="hover:text-[#1e40af]">
                        Dashboard
                      </Link>
                    </li>
                    <li aria-hidden>/</li>
                    <li className="font-medium text-[#0f172a]">Services</li>
                  </>
                : <li className="font-medium text-[#0f172a]">
                    Provide service
                  </li>}
          </ol>
        </nav>

        <div className="rounded-2xl border border-[#e5e7eb] bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-[#0f172a]">
            {fromDashboard
              ? "Update services & profile"
              : "Register your service"}
          </h1>
          <p className="mt-2 text-sm text-[#64748b]">
            {fromDashboard
              ? "Add service lines, adjust PKR prices, or refresh your public details. Changes apply to new booking requests."
              : "This creates your worker profile and priced services. You can update it anytime."}
          </p>
          {guestOnJoin
            ? <output
                className="mt-3 block text-sm text-[#b45309]"
                aria-live="polite"
              >
                You are not signed in yet. Use Log in in the header (or Sign up
                from the login page), then refresh this page to save your
                profile.
              </output>
            : null}

          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {error
              ? <p className="text-sm text-[#b91c1c]" role="alert">
                  {error}
                </p>
              : null}
            {success
              ? <output className="block text-sm text-[#15803d]">
                  {success}
                </output>
              : null}

            <div className="space-y-2">
              <Label htmlFor="ps-name">Display name</Label>
              <p className="text-xs text-[#64748b]">
                Public name shown on your profile and in search.
              </p>
              <Input
                id="ps-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Muhammad Ali"
                className={cn(fieldSurface)}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ps-service">Service category</Label>
                <p className="text-xs text-[#64748b]">
                  Trade you are listed under (electrician, plumber, etc.).
                </p>
                <Select
                  id="ps-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  required
                  className={cn(fieldSurface)}
                >
                  {WORKER_SERVICES.map((s) => (
                    <option key={s} value={s}>
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ps-city">City</Label>
                <p className="text-xs text-[#64748b]">
                  Where you mainly offer this service.
                </p>
                <Input
                  id="ps-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  placeholder="e.g. Lahore"
                  className={cn(fieldSurface)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ps-tier">Price tier</Label>
              <p className="text-xs text-[#64748b]">
                How your rates compare on search (1 = lowest, 5 = highest).
              </p>
              <Select
                id="ps-tier"
                value={priceTier}
                onChange={(e) => setPriceTier(e.target.value)}
                required
                className={cn(fieldSurface)}
              >
                {PRICE_TIERS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="ps-about">About you</Label>
              <p className="text-xs text-[#64748b]">
                Short bio: experience, areas you cover, what you offer.
              </p>
              <Textarea
                id="ps-about"
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                rows={4}
                placeholder="e.g. 8+ years residential wiring in Lahore…"
                className={cn(fieldSurface, "min-h-[100px]")}
              />
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-[#0f172a]">
                    Services &amp; pricing
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Add each job type you offer and its price in PKR.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addRow}
                >
                  Add line
                </Button>
              </div>
              <ul className="space-y-5">
                {rows.map((row, index) => (
                  <li
                    key={row.id}
                    className="rounded-lg border border-slate-200 bg-[#fafafa] p-4 sm:p-5"
                  >
                    <p className="mb-3 text-xs font-medium uppercase tracking-wide text-[#64748b]">
                      Service line {index + 1}
                    </p>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1 space-y-2">
                        <Label htmlFor={`ps-svc-name-${row.id}`}>
                          Service name
                        </Label>
                        <Input
                          id={`ps-svc-name-${row.id}`}
                          value={row.name}
                          onChange={(e) =>
                            setRow(row.id, "name", e.target.value)
                          }
                          placeholder="e.g. Wiring installation"
                          className={cn(fieldSurface)}
                        />
                      </div>
                      <div className="w-full space-y-2 sm:w-40">
                        <Label htmlFor={`ps-svc-price-${row.id}`}>
                          Price (PKR)
                        </Label>
                        <Input
                          id={`ps-svc-price-${row.id}`}
                          type="text"
                          inputMode="numeric"
                          value={row.pricePkr}
                          onChange={(e) =>
                            setRow(row.id, "pricePkr", e.target.value)
                          }
                          placeholder="2500"
                          className={cn(fieldSurface)}
                        />
                      </div>
                      {rows.length > 1
                        ? <div className="flex items-end sm:shrink-0 sm:pb-0.5">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-rose-600"
                              onClick={() => removeRow(row.id)}
                            >
                              Remove
                            </Button>
                          </div>
                        : null}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#1e40af] text-white hover:bg-[#1d4ed8] hover:opacity-100 sm:w-auto"
              disabled={saving || guestOnJoin}
            >
              {saving ? "Saving…" : "Save profile"}
            </Button>
          </form>
        </div>
      </Container>
    </main>
  );
}
