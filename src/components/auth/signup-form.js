"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  const loginHref =
    next?.startsWith("/") && !next.startsWith("//")
      ? `/login?next=${encodeURIComponent(next)}`
      : "/login";

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const form = e.currentTarget;
    const name = form.name.value.trim();
    const email = form.email.value;
    const password = form.password.value;

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          typeof data.error === "string"
            ? data.error
            : "Could not create account.",
        );
        setLoading(false);
        return;
      }

      const dest =
        next?.startsWith("/") &&
        !next.startsWith("//") &&
        (next.startsWith("/booking") ||
          next.startsWith("/join") ||
          next.startsWith("/dashboard"))
          ? next
          : "/";
      router.refresh();
      router.push(dest);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit} noValidate>
      {error
        ? <p
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            role="alert"
          >
            {error}
          </p>
        : null}

      <div className="space-y-2">
        <Label htmlFor="signup-name">Name</Label>
        <Input
          id="signup-name"
          name="name"
          type="text"
          autoComplete="name"
          className="h-11 border-slate-200 bg-white text-[#0f172a] shadow-none placeholder:text-slate-400 focus-visible:border-[#1e40af] focus-visible:ring-[#3b82f6]/30"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-email">Email</Label>
        <Input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-11 border-slate-200 bg-white text-[#0f172a] shadow-none placeholder:text-slate-400 focus-visible:border-[#1e40af] focus-visible:ring-[#3b82f6]/30"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signup-password">Password</Label>
        <Input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          className="h-11 border-slate-200 bg-white text-[#0f172a] shadow-none placeholder:text-slate-400 focus-visible:border-[#1e40af] focus-visible:ring-[#3b82f6]/30"
        />
        <p className="text-xs text-[#64748b]">At least 8 characters.</p>
      </div>

      <Button
        type="submit"
        className="h-11 w-full bg-[#1e40af] text-white shadow-sm hover:bg-[#1d4ed8] hover:opacity-100"
        disabled={loading}
      >
        {loading ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-sm text-[#64748b]">
        Already have an account?{" "}
        <Link
          href={loginHref}
          className="font-medium text-[#1e40af] underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
