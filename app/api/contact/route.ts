import { budgets, services } from "../../content";
import { createRateLimit, isForeign, visitorOf } from "../rate-limit";

// 5 messages per visitor every 10 minutes.
const isLimited = createRateLimit(5, 10 * 60 * 1000);

const MAX_LENGTH = { name: 100, email: 200, message: 5000 };
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

/** Emails a project request from the form to the address in CONTACT_TO. */
export async function POST(request: Request) {
  if (isForeign(request)) return Response.json({ error: "forbidden" }, { status: 403 });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "invalid" }, { status: 400 });
  const read = (key: string) => {
    const value = (body as Record<string, unknown>)[key];
    return typeof value === "string" ? value.trim() : "";
  };

  // People never see this field, so only bots fill it in. Let them think it worked.
  if (read("website")) return Response.json({ ok: true });

  const name = read("name").replace(/\s+/g, " ");
  const email = read("email");
  const message = read("message");
  const valid =
    name &&
    message &&
    EMAIL.test(email) &&
    name.length <= MAX_LENGTH.name &&
    email.length <= MAX_LENGTH.email &&
    message.length <= MAX_LENGTH.message;
  if (!valid) return Response.json({ error: "invalid" }, { status: 400 });

  // Only accept the choices the form offers.
  const service = services.find(({ title }) => title === read("service"))?.title ?? "Not sure yet";
  const budget = budgets.find((option) => option === read("budget")) ?? "Not sure yet";

  if (isLimited(visitorOf(request))) return Response.json({ error: "busy" }, { status: 429 });

  const { RESEND_API_KEY: key, CONTACT_TO: to, CONTACT_FROM: from } = process.env;
  if (!key || !to || !from) {
    console.error("The form needs RESEND_API_KEY, CONTACT_TO and CONTACT_FROM. Add them to .env.local.");
    return Response.json({ error: "unavailable" }, { status: 503 });
  }

  const reply = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email, // so "Reply" goes straight to the visitor
      subject: `New project request from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Service: ${service}`,
        `Budget: ${budget}`,
        "",
        message,
        "",
        "--",
        "Sent from the form on your portfolio. Press Reply to answer the visitor.",
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!reply?.ok) {
    console.error("Resend request failed:", reply ? `${reply.status} ${await reply.text()}` : "no response");
    return Response.json({ error: "unavailable" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
