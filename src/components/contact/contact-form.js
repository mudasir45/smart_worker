"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setStatus("sending");

    const form = e.currentTarget;
    const payload = {
      name: form.name.value,
      email: form.email.value,
      subject: form.subject.value,
      message: form.message.value,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          typeof data.error === "string" ? data.error : "Something went wrong.",
        );
        setStatus("idle");
        return;
      }

      setStatus("sent");
      form.reset();
    } catch {
      setError("Network error. Please try again.");
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <output
        className="block rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] p-6 text-center text-[#166534]"
        aria-live="polite"
      >
        <p className="font-semibold">Thanks—we received your message.</p>
        <p className="mt-2 text-sm text-[#15803d]">
          We&apos;ll get back to you as soon as we can.
        </p>
        <button
          type="button"
          className="mt-4 text-sm font-medium text-[#1e40af] underline-offset-4 hover:underline"
          onClick={() => {
            setStatus("idle");
          }}
        >
          Send another message
        </button>
      </output>
    );
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit} noValidate>
      <div className="space-y-2">
        <Label htmlFor="contact-name" className="text-[#0f172a]">
          Name
        </Label>
        <Input
          id="contact-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          placeholder="Your name"
          className="border-[#e2e8f0] bg-white"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-email" className="text-[#0f172a]">
          Email
        </Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="border-[#e2e8f0] bg-white"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-subject" className="text-[#0f172a]">
          Topic
        </Label>
        <Select
          id="contact-subject"
          name="subject"
          defaultValue="general"
          className="border-[#e2e8f0] bg-white"
        >
          <option value="general">General inquiry</option>
          <option value="support">Support</option>
          <option value="business">Business / partnerships</option>
          <option value="worker">Joining as a worker</option>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message" className="text-[#0f172a]">
          Message
        </Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="How can we help?"
          className="border-[#e2e8f0] bg-white"
        />
      </div>

      {error
        ? <p className="text-sm text-[#b91c1c]" role="alert">
            {error}
          </p>
        : null}

      <Button
        type="submit"
        disabled={status === "sending"}
        className="w-full bg-[#f97316] text-white hover:opacity-95 sm:w-auto sm:min-w-[160px]"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
