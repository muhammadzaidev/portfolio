"use client";

import { useRef, useState, type FormEvent } from "react";
import { budgets, contact, services } from "../content";

const field =
  "w-full border-b-2 border-fg/40 bg-transparent py-3 text-2xl tracking-tight text-fg transition-colors focus:border-red focus:outline-none";
const chip =
  "cursor-pointer rounded-full bg-fg/8 px-5 py-3 transition hover:bg-fg/16 has-checked:bg-red has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-red";

type Status = "idle" | "sending" | "sent" | "busy" | "failed" | "whatsapp";

const notes: Record<Status, string> = {
  idle: "",
  sending: "",
  sent: "Thank you! Your message is on its way to Zaid. He will reply to your email.",
  busy: "You have sent several messages already. Please wait a few minutes, or use WhatsApp.",
  failed: `Sorry, your message was not sent. Please try again, use WhatsApp, or write to ${contact.email}.`,
  whatsapp: "Your message should open in WhatsApp. Press send there to finish.",
};

/** Emails the request through /api/contact, or opens it in WhatsApp. */
export function ProjectForm() {
  const [status, setStatus] = useState<Status>("idle");
  const form = useRef<HTMLFormElement>(null);

  async function sendEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const target = e.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(target))),
      });
      if (response.ok) target.reset();
      setStatus(response.ok ? "sent" : response.status === 429 ? "busy" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  function openWhatsApp() {
    if (!form.current) return;
    // WhatsApp needs no email address, so only check the other two fields.
    for (const name of ["name", "message"]) {
      const input = form.current.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement;
      if (!input.reportValidity()) return;
    }
    const data = new FormData(form.current);
    const brief = [
      `Hi Zaid, I'm ${data.get("name")}.`,
      `Service: ${data.get("service") ?? "Not sure yet"}`,
      `Budget: ${data.get("budget") ?? "Not sure yet"}`,
      "",
      data.get("message"),
    ].join("\r\n");
    window.open(
      `https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(brief)}`,
      "_blank",
      "noopener",
    );
    setStatus("whatsapp");
  }

  return (
    <form ref={form} onSubmit={sendEmail} className="relative rounded-[28px] bg-surface p-7 sm:p-10 lg:rounded-[40px]">
      <div className="grid gap-9 sm:grid-cols-2 sm:gap-8">
        <label className="block text-soft">
          Your name
          <input name="name" required maxLength={100} autoComplete="name" className={`${field} mt-2`} />
        </label>
        <label className="block text-soft">
          Your email
          <input name="email" type="email" required maxLength={200} autoComplete="email" className={`${field} mt-2`} />
        </label>
      </div>

      <Choice legend="What do you need?" name="service" options={services.map(({ title }) => title)} />
      <Choice legend="Budget" name="budget" options={budgets} />

      <label className="mt-9 block text-soft">
        About your project
        <textarea name="message" required maxLength={5000} rows={3} className={`${field} mt-2 resize-y`} />
      </label>

      {/* A trap for spam bots. People and screen readers never reach it. */}
      <div aria-hidden className="absolute left-0 top-0 size-px overflow-hidden opacity-0">
        <input name="website" tabIndex={-1} autoComplete="off" aria-label="Leave this empty" />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="submit" aria-disabled={status === "sending"} className="btn flex-1 px-6 py-4 aria-disabled:opacity-70">
          {status === "sending" ? "Sending..." : "Send message"}
        </button>
        <button
          type="button"
          onClick={openWhatsApp}
          className="flex-1 cursor-pointer rounded-full bg-fg/12 px-6 py-4 font-semibold transition hover:bg-fg hover:text-ink"
        >
          Use WhatsApp
        </button>
      </div>

      <p role="status" className="mt-5 text-lg leading-relaxed empty:hidden">
        {notes[status]}
      </p>
    </form>
  );
}

function Choice({ legend, name, options }: { legend: string; name: string; options: string[] }) {
  return (
    <fieldset className="mt-9">
      <legend className="text-soft">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option} className={chip}>
            <input type="radio" name={name} value={option} className="sr-only" />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
