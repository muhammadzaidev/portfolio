"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Content } from "../content";

type FormField = Content["form"]["fields"][number];

const line =
  "mt-2 w-full border-b-2 border-fg/40 bg-transparent py-3 text-2xl tracking-tight text-fg transition-colors focus:border-red focus:outline-none";
const chip =
  "cursor-pointer rounded-full bg-fg/8 px-5 py-3 transition hover:bg-fg/16 has-checked:bg-red has-checked:text-onred has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-red";

type Status = "idle" | "sending" | "sent" | "busy" | "failed" | "whatsapp";
type Props = { form: Content["form"]; services: string[]; contact: Content["contact"] };

/** Sends the fields chosen in /admin through /api/contact, or opens them in WhatsApp. */
export function ProjectForm({ form, services, contact }: Props) {
  const [status, setStatus] = useState<Status>("idle");
  const element = useRef<HTMLFormElement>(null);

  const notes: Record<Status, string> = {
    idle: "",
    sending: "",
    sent: form.thanks,
    busy: "You have sent several messages already. Please wait a few minutes, or use WhatsApp.",
    failed: `Sorry, your message was not sent. Please try again, use WhatsApp, or write to ${contact.email}.`,
    whatsapp: "Your message should open in WhatsApp. Press send there to finish.",
  };

  const read = (target: HTMLFormElement) => {
    const data = new FormData(target);
    return form.fields.map(({ label }, i) => ({ label, value: data.getAll(`field-${i}`).join(", ") }));
  };

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const target = e.currentTarget;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: read(target), website: new FormData(target).get("website") }),
      });
      if (response.ok) target.reset();
      setStatus(response.ok ? "sent" : response.status === 429 ? "busy" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  function openWhatsApp() {
    const target = element.current;
    if (!target) return;
    // WhatsApp needs no email address, so every other field is checked but not that one.
    for (const [i, { type }] of form.fields.entries()) {
      if (type === "email") continue;
      const input = target.querySelector<HTMLInputElement>(`[name="field-${i}"]`);
      if (input && !input.reportValidity()) return;
    }
    const brief = read(target)
      .filter(({ value }) => value)
      .map(({ label, value }) => `${label.replace(/[:?]$/, (end) => (end === "?" ? "?" : ""))}${label.endsWith("?") ? " " : ": "}${value}`);
    window.open(
      `https://wa.me/${contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(["Hi! I found your website.", "", ...brief].join("\r\n"))}`,
      "_blank",
      "noopener",
    );
    setStatus("whatsapp");
  }

  return (
    <form ref={element} onSubmit={send} className="relative rounded-[28px] bg-surface p-7 sm:p-10 lg:rounded-[40px]">
      <div className="grid gap-9 sm:grid-cols-2 sm:gap-x-8">
        {form.fields.map((field, i) => (
          <div key={field.label} className={field.half ? "" : "sm:col-span-2"}>
            <FieldInput field={field} name={`field-${i}`} options={field.useServices ? services : field.options} />
          </div>
        ))}
      </div>

      {/* A trap for spam bots. People and screen readers never reach it. */}
      <div aria-hidden className="absolute left-0 top-0 size-px overflow-hidden opacity-0">
        <input name="website" tabIndex={-1} autoComplete="off" aria-label="Leave this empty" />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button type="submit" aria-disabled={status === "sending"} className="btn flex-1 px-6 py-4 aria-disabled:opacity-70">
          {status === "sending" ? "Sending..." : form.button}
        </button>
        {form.whatsapp && (
          <button
            type="button"
            onClick={openWhatsApp}
            className="flex-1 cursor-pointer rounded-full bg-fg/12 px-6 py-4 font-semibold transition hover:bg-fg hover:text-ink"
          >
            Use WhatsApp
          </button>
        )}
      </div>

      <p role="status" className="mt-5 text-lg leading-relaxed empty:hidden">
        {notes[status]}
      </p>
    </form>
  );
}

function FieldInput({ field, name, options }: { field: FormField; name: string; options: string[] }) {
  const { label, type, required } = field;

  if (type === "choice" || type === "multi") {
    return (
      <fieldset>
        <legend className="text-soft">{label}</legend>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {options.map((option) => (
            <label key={option} className={chip}>
              {/* A browser can require one radio button, but not "at least one" checkbox: the server checks that. */}
              <input type={type === "multi" ? "checkbox" : "radio"} name={name} value={option} required={required && type === "choice"} className="sr-only" />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <label className="block text-soft">
      {label}
      {type === "area" ? (
        <textarea name={name} required={required} maxLength={5000} rows={3} className={`${line} resize-y`} />
      ) : (
        <input
          name={name}
          type={type}
          required={required}
          maxLength={200}
          autoComplete={type === "email" ? "email" : type === "tel" ? "tel" : /\bname\b/i.test(label) ? "name" : undefined}
          className={line}
        />
      )}
    </label>
  );
}
