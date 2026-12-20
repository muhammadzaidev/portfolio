"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";
import type { Media } from "../../../lib/data";
import { deleteMedia } from "../../actions";
import { button } from "../../ui";
import { upload } from "../upload";

export function MediaLibrary({ media }: { media: Media[] }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();

  function add(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const files = [...(input.files ?? [])];
    if (!files.length) return;
    setError("");
    start(async () => {
      try {
        for (const file of files) await upload(file);
      } catch (problem) {
        setError((problem as Error).message);
      }
      input.value = "";
      router.refresh();
    });
  }

  function remove({ id, name }: Media) {
    if (!window.confirm(`Delete “${name}” for good?`)) return;
    start(async () => setError((await deleteMedia(id)).errors?.[0] ?? ""));
  }

  return (
    <>
      <label className={`${button.main} mt-8 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-red`}>
        {busy ? "One moment..." : "Upload pictures"}
        <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/avif,image/gif" disabled={busy} onChange={add} className="sr-only" />
      </label>
      <p role="alert" className="mt-4 empty:hidden">
        {error}
      </p>
      {media.length ? (
        <ul className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3">
          {media.map((picture) => (
            <li key={picture.id}>
              <span className="relative block aspect-[4/3] overflow-clip rounded-xl bg-surface">
                <Image src={`/media/${picture.id}`} alt="" fill sizes="280px" className="object-contain" />
              </span>
              <p className="mt-2 truncate font-medium">{picture.name}</p>
              <p className="text-sm text-muted">
                {picture.width} × {picture.height}, {Math.max(1, Math.round(picture.size / 1024))} KB
              </p>
              <button type="button" disabled={busy} aria-label={`Delete ${picture.name}`} onClick={() => remove(picture)} className={`${button.small} mt-2`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 text-soft">You have not uploaded any pictures yet.</p>
      )}
    </>
  );
}
