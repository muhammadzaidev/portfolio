"use client";

import { useRouter } from "next/navigation";
import { inputStyle } from "../../ui";

export function PagePicker({ pages, value }: { pages: { path: string; label: string }[]; value: string }) {
  const router = useRouter();
  return (
    <select
      aria-label="Page to test"
      value={value}
      onChange={(e) => router.push(`/admin/speed?page=${encodeURIComponent(e.target.value)}`)}
      className={`${inputStyle} !w-auto min-w-[220px] max-w-[320px]`}
    >
      {pages.map(({ path, label }) => (
        <option key={path} value={path}>
          {label}
        </option>
      ))}
    </select>
  );
}
