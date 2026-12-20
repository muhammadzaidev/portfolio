"use client";

import { useEffect, type ReactNode } from "react";
import { button } from "../ui";

/** Stays at the bottom of the screen, and warns before unsaved changes are lost. */
export function SaveBar({ busy, changed, note, label = "Save", children }: { busy: boolean; changed: boolean; note: string; label?: string; children?: ReactNode }) {
  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/90 backdrop-blur-md lg:left-[264px]">
      <div className="mx-auto flex max-w-[1260px] flex-wrap items-center gap-2.5 px-5 py-3 lg:px-10">
        <button type="submit" disabled={busy || !changed} className={button.main}>
          {busy ? "Saving..." : label}
        </button>
        {children}
        <p role="status" className="ml-auto text-sm text-soft">
          {note || (changed ? "You have unsaved changes." : "")}
        </p>
      </div>
    </div>
  );
}
