import { Resend } from "resend";

/**
 * POST /api/contact  { name, email, message, company? }
 * Env: RESEND_API_KEY (required), CONTACT_TO (required: Yogi's inbox for now,
 * Tanay's later), CONTACT_FROM (optional, a verified sender).
 * `company` is a honeypot: if filled, pretend success and drop it.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "invalid request" }, { status: 400 });
  }
  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const message = String(body.message ?? "").trim().slice(0, 5000);
  if (body.company) return Response.json({ ok: true });

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    return Response.json({ error: "check name, email and message" }, { status: 400 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) return Response.json({ error: "contact is not configured" }, { status: 500 });

  const resend = new Resend(key);
  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
    to: [to],
    replyTo: email,
    subject: `Portfolio message from ${name}`,
    text: `${message}\n\n— ${name} <${email}>`,
  });
  if (error) return Response.json({ error: "send failed" }, { status: 502 });
  return Response.json({ ok: true });
}
