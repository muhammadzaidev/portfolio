"use client";

import { ArrowRight, CircleX, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useActionState, useState } from "react";
import { login } from "../actions";
import { button, inputStyle } from "../ui";

const field = `${inputStyle} !h-12 !pl-11`;
const fieldIcon = "pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-muted transition peer-focus:text-red";

export function LoginForm() {
  const [error, action, busy] = useActionState(login, "");
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  return (
    <form action={action} className="grid gap-5">
      <div className="grid gap-1.5">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <div className="relative">
          <input
            id="email"
            name="email"
            type="email"
            required
            autoFocus
            autoComplete="username"
            placeholder="you@example.com"
            className={`peer ${field}`}
          />
          <Mail aria-hidden className={fieldIcon} />
        </div>
      </div>

      <div className="grid gap-1.5">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={shown ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Your password"
            onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
            className={`peer ${field} !pr-12`}
          />
          <LockKeyhole aria-hidden className={fieldIcon} />
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
            className="absolute right-1.5 top-1/2 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted transition hover:bg-fg/6 hover:text-fg"
          >
            {shown ? <EyeOff aria-hidden className="size-[18px]" /> : <Eye aria-hidden className="size-[18px]" />}
          </button>
        </div>
        {caps && <p className="text-[13px] text-warn-text">Caps Lock is on.</p>}
      </div>

      <button type="submit" disabled={busy} className={`${button.main} group mt-1 h-12 w-full shadow-[0_8px_24px_-8px_var(--accent)]`}>
        {busy ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        {busy ? "Signing in..." : "Sign in"}
        {!busy && <ArrowRight aria-hidden className="transition group-hover:translate-x-0.5" />}
      </button>

      <p role="alert" className="flex items-start gap-2.5 rounded-lg border border-bad/40 bg-bad/6 px-3.5 py-3 text-sm empty:hidden">
        {error && (
          <>
            <CircleX aria-hidden className="mt-px size-4 shrink-0 text-bad" />
            {error}
          </>
        )}
      </p>
    </form>
  );
}
