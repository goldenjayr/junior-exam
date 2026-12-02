import nodemailer from "nodemailer";
import {
  buildEmail,
  createRateLimiter,
  MAX_BODY_BYTES,
} from "@/lib/submit-email";

// ponytail: hardcoded examiner map — move to a DB when adding one means
// more than a one-line edit.
const EXAMINERS: Record<string, string> = {
  jayr: "jayr@thorneconsultingco.com",
  jack: "jack@thorneconsultingco.com",
  iven: "iven@thorneconsultingco.com",
  andrei: "andrei@thorneconsultingco.com",
  neil: "neil@thorneconsultingco.com",
  pragya: "pragya@thorneconsultingco.com",
};
const DEFAULT_EXAMINER = "jayr";

// 10 submissions per IP per 10 minutes (see ponytail note in createRateLimiter).
const allow = createRateLimiter(10, 10 * 60 * 1000);

function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

export async function POST(request: Request) {
  if (!allow(clientIp(request))) {
    return Response.json({ ok: false, error: "Too many submissions" }, { status: 429 });
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return Response.json({ ok: false, error: "Body too large" }, { status: 413 });
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return Response.json({ ok: false, error: "Body too large" }, { status: 413 });
    }
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "Malformed JSON" }, { status: 400 });
  }

  const email = buildEmail(body);
  if (!email.ok) {
    return Response.json({ ok: false, error: email.error }, { status: 400 });
  }
  const to = Object.hasOwn(EXAMINERS, email.examiner)
    ? EXAMINERS[email.examiner]
    : EXAMINERS[DEFAULT_EXAMINER];

  try {
    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });
    await transport.sendMail({
      from: process.env.GMAIL_USER,
      to,
      subject: email.subject,
      html: email.html,
    });
  } catch (err) {
    console.error("Gmail send error:", err);
    return Response.json({ ok: false }, { status: 502 });
  }
  return Response.json({ ok: true });
}
