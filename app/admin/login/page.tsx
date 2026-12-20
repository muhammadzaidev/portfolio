import { ArrowLeft, ChartNoAxesCombined, FileText, Gauge, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ThemeToggle } from "../../components/theme-toggle";
import { hasLogin, isAdmin } from "../../lib/auth";
import { getContent } from "../../lib/data";
import { hasDatabase } from "../../lib/db";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const features = [
  { icon: FileText, title: "Blog and pages", text: "Write posts with built-in SEO checks and edit every section." },
  { icon: ChartNoAxesCombined, title: "Google Search", text: "Clicks, searches and positions from Search Console." },
  { icon: Gauge, title: "Page speed", text: "Phone and computer scores from PageSpeed Insights." },
];

export default async function LoginPage() {
  const { site, hero } = await getContent();
  return (
    <div className="grid min-h-svh bg-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside className="relative isolate flex flex-col justify-between overflow-clip bg-red p-10 text-onred max-lg:hidden xl:p-14">
        {/* Dotted texture, fading towards the bottom */}
        <span
          aria-hidden
          className="absolute inset-0 -z-10 opacity-25 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]"
        />
        <span aria-hidden className="absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-white/10 blur-3xl" />
        <span aria-hidden className="absolute -bottom-48 -left-24 -z-10 size-[460px] rounded-full bg-black/20 blur-3xl" />

        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-white font-display text-2xl font-black text-red shadow-lg">
            {site.logo.slice(0, 1)}
          </span>
          <span>
            <span className="block font-display text-2xl font-black uppercase leading-none tracking-tight">{site.logo}</span>
            <span className="text-sm opacity-75">Admin panel</span>
          </span>
        </div>

        <div className="max-w-[500px]">
          <h2 className="font-display text-[clamp(52px,5.4vw,84px)] font-black uppercase leading-[0.9]">Your site, under control</h2>
          <p className="mt-5 max-w-[420px] text-lg opacity-85">Everything on your portfolio, in one place.</p>
          <ul className="mt-10 grid gap-3">
            {features.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">
                  <Icon aria-hidden className="size-5" />
                </span>
                <span>
                  <span className="block font-semibold">{title}</span>
                  <span className="text-[15px] opacity-80">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-3">
          {hero.photo && (
            <span className="relative size-11 overflow-hidden rounded-full bg-white/20 ring-2 ring-white/40">
              <Image src={hero.photo} alt="" fill sizes="96px" loading="eager" className="origin-[50%_8%] scale-[2.2] object-cover object-top" />
            </span>
          )}
          <span className="text-sm">
            <span className="block font-semibold">
              {hero.firstName} {hero.lastName}
            </span>
            <span className="opacity-75">Site owner</span>
          </span>
        </div>
      </aside>

      <main className="relative isolate flex flex-col overflow-clip px-5 py-6 sm:px-10">
        <span aria-hidden className="absolute left-1/2 top-1/3 -z-10 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red/10 blur-3xl" />
        <div className="flex items-center justify-between gap-4">
          <a href="/" className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-soft transition hover:bg-fg/5 hover:text-fg">
            <ArrowLeft aria-hidden className="size-4" />
            Back to site
          </a>
          <ThemeToggle />
        </div>

        <div className="m-auto w-full max-w-[440px] py-10">
          <div className="rounded-2xl border border-line bg-surface/90 p-7 shadow-[0_24px_64px_-24px_rgb(0_0_0/0.25)] backdrop-blur sm:p-9">
            <span className="mb-6 flex items-center gap-2.5 lg:hidden">
              <span className="grid size-9 place-items-center rounded-lg bg-red font-display text-lg font-black text-onred">{site.logo.slice(0, 1)}</span>
              <span className="font-display text-xl font-black uppercase">{site.logo}</span>
            </span>
            <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.02em]">Sign in</h1>
            <p className="mb-7 mt-1.5 text-soft">Welcome back. Sign in to manage your site.</p>
            <Suspense>
              <Login />
            </Suspense>
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-center text-[13px] text-muted">
            <ShieldCheck aria-hidden className="size-4 shrink-0" />
            Protected sign-in. Too many wrong tries lock it for 15 minutes.
          </p>
        </div>

        <p className="text-center text-xs text-muted">
          © {site.logo} · Admin panel
        </p>
      </main>
    </div>
  );
}

async function Login() {
  if (await isAdmin()) redirect("/admin");
  if (hasLogin() && hasDatabase) return <LoginForm />;
  return (
    <div className="grid gap-4 leading-relaxed text-soft">
      <p>The admin panel needs these settings on the server first:</p>
      <ul className="grid list-disc gap-3 pl-5">
        {!hasDatabase && (
          <li>
            <strong className="text-fg">DATABASE_URL</strong>: in Vercel, open Storage, create a Neon database and connect it to this project.
          </li>
        )}
        {!hasLogin() && (
          <li>
            <strong className="text-fg">ADMIN_EMAIL</strong> and <strong className="text-fg">ADMIN_PASSWORD</strong> (at least 12 characters), under
            Environment Variables.
          </li>
        )}
      </ul>
      <p>Then deploy once more and come back to this page.</p>
    </div>
  );
}
