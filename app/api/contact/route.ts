import type { Answer } from "../../lib/data";
import { getContent } from "../../lib/data";
import { hasDatabase, query } from "../../lib/db";
import { isEmail } from "../../lib/schema";
import { createRateLimit, isForeign, visitorOf } from "../rate-limit";

// 5 messages per visitor every 10 minutes.
const isLimited = createRateLimit(5, 10 * 60 * 1000);

/** Saves a message from the form in the admin inbox and emails it to CONTACT_TO. */
export async function POST(request: Request) {
  if (isForeign(request)) return Response.json({ error: "forbidden" }, { status: 403 });

  const body = (await request.json().catch(() => null)) as { answers?: unknown; website?: unknown } | null;
  if (!body || typeof body !== "object") return Response.json({ error: "invalid" }, { status: 400 });

  // People never see this field, so only bots fill it in. Let them think it worked.
  if (body.website) return Response.json({ ok: true });

  const { form, services, maintenance } = await getContent();
  if (!form.on || maintenance.on) return Response.json({ error: "unavailable" }, { status: 503 });

  // Only the fields and choices the form really has are accepted.
  const given = new Map<unknown, unknown>((Array.isArray(body.answers) ? body.answers : []).map((item) => [item?.label, item?.value]));
  const answers: Answer[] = [];
  let replyTo = "";
  for (const { label, type, required, useServices, options } of form.fields) {
    const raw = given.get(label);
    let value = typeof raw === "string" ? raw.trim() : "";
    if (type === "choice" || type === "multi") {
      const allowed = useServices ? services.items.map(({ title }) => title) : options;
      value = type === "multi" ? allowed.filter((option) => value.split(", ").includes(option) || value === option).join(", ") : (allowed.find((option) => option === value) ?? "");
    } else if (type !== "area") {
      value = value.replace(/\s+/g, " ");
    }
    const tooLong = value.length > (type === "area" ? 5000 : type === "multi" ? 2000 : 200);
    if ((required && !value) || tooLong || (type === "email" && value && !isEmail(value)))
      return Response.json({ error: "invalid" }, { status: 400 });
    if (type === "email" && !replyTo) replyTo = value;
    if (value) answers.push({ label, value });
  }
  if (!answers.length) return Response.json({ error: "invalid" }, { status: 400 });

  if (isLimited(visitorOf(request))) return Response.json({ error: "busy" }, { status: 429 });

  const saved = await save(answers);
  const emailed = await email(answers, replyTo, form.fields.find(({ type }) => type === "text")?.label);
  if (saved && emailed) await query("update messages set emailed = true where id = $1", [saved]).catch(() => null);

  // The message is safe if either of them worked.
  if (!saved && !emailed) return Response.json({ error: "unavailable" }, { status: 502 });
  return Response.json({ ok: true });
}

async function save(answers: Answer[]) {
  if (!hasDatabase) return undefined;
  try {
    const [row] = await query<{ id: string }>("insert into messages (answers) values ($1::text::jsonb) returning id", [JSON.stringify(answers)]);
    return row.id;
  } catch (error) {
    console.error("The message could not be saved:", error);
    return undefined;
  }
}

async function email(answers: Answer[], replyTo: string, nameLabel?: string) {
  const { RESEND_API_KEY: key, CONTACT_TO: to, CONTACT_FROM: from } = process.env;
  if (!key || !to || !from) {
    console.error("Emailing messages needs RESEND_API_KEY, CONTACT_TO and CONTACT_FROM.");
    return false;
  }
  const name = answers.find(({ label }) => label === nameLabel)?.value || replyTo || "a visitor";
  const reply = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: replyTo || undefined, // so "Reply" goes straight to the visitor
      subject: `New project request from ${name.slice(0, 100)}`,
      text: [
        ...answers.map(({ label, value }) => (value.includes("\n") || value.length > 80 ? `\n${label}\n${value}\n` : `${label}: ${value}`)),
        "",
        "--",
        `Sent from the form on your portfolio.${replyTo ? " Press Reply to answer the visitor." : ""}`,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!reply?.ok) console.error("Resend request failed:", reply ? `${reply.status} ${await reply.text()}` : "no response");
  return Boolean(reply?.ok);
}
