import { Suspense, type ReactNode } from "react";
import type { Content } from "../content";
import { isAdmin } from "../lib/auth";
import { getContent } from "../lib/data";
import { SmoothScroll } from "./smooth-scroll";

/** Wraps every public page. In maintenance mode only a signed-in admin sees past it. */
export async function SiteGate({ children }: { children: ReactNode }) {
  const { maintenance } = await getContent();
  const page = (
    <>
      <SmoothScroll />
      {children}
    </>
  );
  if (!maintenance.on) return page;
  const closed = <Maintenance maintenance={maintenance} />;
  return (
    <Suspense fallback={closed}>
      <AdminOnly otherwise={closed}>{page}</AdminOnly>
    </Suspense>
  );
}

async function AdminOnly({ children, otherwise }: { children: ReactNode; otherwise: ReactNode }) {
  if (!(await isAdmin())) return otherwise;
  return (
    <>
      <p className="fixed inset-x-0 bottom-0 z-60 bg-fg px-5 py-2.5 text-center text-sm font-medium text-ink">
        Maintenance mode is on. Only you can see this page.{" "}
        <a href="/admin/edit/maintenance" className="underline underline-offset-4">
          Change it
        </a>
      </p>
      {children}
    </>
  );
}

function Maintenance({ maintenance: { title, message } }: { maintenance: Content["maintenance"] }) {
  return (
    <main className="relative flex min-h-svh flex-col justify-end overflow-clip">
      <div className="shell pb-16">
        <h1 className="font-display text-[clamp(84px,19vw,300px)] font-black uppercase leading-[0.85]">{title}</h1>
        {message && <p className="mt-8 max-w-[560px] text-xl leading-relaxed text-soft lg:text-2xl">{message}</p>}
      </div>
      <div aria-hidden className="footer-wave h-[60px]" />
      <div aria-hidden className="-mt-px h-[22svh] bg-red" />
    </main>
  );
}
