/**
 * Transactional email via [Resend](https://resend.com) HTTP API (no extra npm deps).
 * Set `RESEND_API_KEY` and `EMAIL_FROM` (verified sender in Resend).
 */

/**
 * @param {{ to: string; subject: string; html: string; text?: string }} opts
 * @returns {Promise<{ ok: boolean; skipped?: boolean; error?: string }>}
 */
export async function sendEmail({ to, subject, html, text }) {
  const trimmedTo = to?.trim();
  if (!trimmedTo) {
    return { ok: false, error: "missing_recipient" };
  }

  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM?.trim();
  if (!key || !from) {
    console.warn(
      "[send-email] RESEND_API_KEY or EMAIL_FROM not set; skipping:",
      subject,
      "→",
      trimmedTo,
    );
    return { ok: false, skipped: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [trimmedTo],
        subject,
        html,
        text: text ?? undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg =
        typeof data.message === "string" ? data.message : `HTTP ${res.status}`;
      console.error("[send-email] Resend error:", msg, data);
      return { ok: false, error: msg };
    }
    return { ok: true };
  } catch (e) {
    console.error("[send-email]", e);
    return { ok: false, error: e instanceof Error ? e.message : "send_failed" };
  }
}

/**
 * @param {{
 *   to: string;
 *   customerName: string;
 *   workerName: string;
 *   serviceName: string;
 *   status: "confirmed" | "declined";
 * }} p
 */
export async function sendBookingResponseEmail(p) {
  const isAccepted = p.status === "confirmed";
  const subject = isAccepted
    ? `${p.workerName} accepted your WorkerBook request`
    : `Update on your WorkerBook request`;

  const headline = isAccepted
    ? "Your booking was accepted"
    : "Your booking was declined";

  const body = isAccepted
    ? `<p><strong>${escapeHtml(p.workerName)}</strong> accepted your request for <strong>${escapeHtml(p.serviceName)}</strong>.</p><p>They may contact you using the phone number you provided.</p>`
    : `<p><strong>${escapeHtml(p.workerName)}</strong> is not available for <strong>${escapeHtml(p.serviceName)}</strong> at this time.</p><p>You can search for other workers on WorkerBook.</p>`;

  const html = `<!DOCTYPE html><html><body style="font-family:system-ui,sans-serif;line-height:1.5;color:#0f172a;">
<p>Hi ${escapeHtml(p.customerName || "there")},</p>
<h2 style="color:#1e40af;margin:0 0 12px;">${headline}</h2>
${body}
<p style="margin-top:24px;font-size:13px;color:#64748b;">This message was sent by WorkerBook.</p>
</body></html>`;

  const text = `${headline}\n\n${isAccepted ? `${p.workerName} accepted your request for "${p.serviceName}".` : `${p.workerName} declined your request for "${p.serviceName}".`}\n`;

  return sendEmail({ to: p.to, subject, html, text });
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
