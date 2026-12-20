"use client";

import Image from "next/image";
import { useId, useRef, useState, type ChangeEvent } from "react";
import type { Media } from "../../lib/data";
import { button } from "../ui";
import { upload } from "./upload";

// Pictures that came with the site
const originals = ["zaid.png", "dep-llc.png", "fisio-desktop.webp", "fisio-phone.webp", "skinnuit-desktop.webp", "skinnuit-phone.webp", "project-1.webp", "project-2.webp", "icon.png"].map(
  (name) => ({ src: `/images/${name}`, name }),
);

type Props = { label: string; help?: string; value: string; media: Media[]; canClear: boolean; onChange: (src: string) => void };

export function PicturePicker({ label, help, value, media, canClear, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const name = useId();

  async function send(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await upload(file));
    } catch (problem) {
      setError((problem as Error).message);
    }
    setBusy(false);
    input.value = "";
  }

  return (
    <div role="group" aria-labelledby={name} className="grid gap-2">
      <span id={name} className="font-medium">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <span className="relative grid size-28 shrink-0 place-items-center overflow-clip rounded-xl border border-line bg-fg/5 text-sm text-muted">
          {value ? <Image src={value} alt="" fill sizes="112px" className="object-contain" /> : "None"}
        </span>
        <div className="flex flex-wrap gap-2">
          <label className={`${button.small} has-focus-visible:outline-2 has-focus-visible:outline-red`}>
            {busy ? "Uploading..." : "Upload"}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" disabled={busy} onChange={send} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              dialog.current?.showModal();
            }}
            className={button.small}
          >
            Choose from library
          </button>
          {canClear && value && (
            <button type="button" onClick={() => onChange("")} className={button.small}>
              Remove picture
            </button>
          )}
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      {help && <p className="text-sm leading-relaxed text-muted">{help}</p>}

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        aria-label="Choose a picture"
        className="m-auto max-h-[85svh] w-[min(860px,94vw)] rounded-2xl bg-surface p-6 text-fg backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight">Choose a picture</h2>
          <button type="button" onClick={() => dialog.current?.close()} className={button.small}>
            Close
          </button>
        </div>
        {open && (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[...media.map(({ id, name }) => ({ src: `/media/${id}`, name })), ...originals].map((picture) => (
              <li key={picture.src}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(picture.src);
                    dialog.current?.close();
                  }}
                  className="block w-full cursor-pointer rounded-xl p-1.5 text-left transition hover:bg-fg/10"
                >
                  <span className="relative block aspect-square overflow-clip rounded-lg bg-fg/5">
                    <Image src={picture.src} alt="" fill sizes="200px" className="object-contain" />
                  </span>
                  <span className="mt-1.5 block truncate text-sm">{picture.name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </dialog>
    </div>
  );
}
