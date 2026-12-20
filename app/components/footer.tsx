import type { Content } from "../content";
import { LocalTime } from "./local-time";

/** The water wins: the page ends fully flooded. */
export function Footer({ contact }: { contact: Content["contact"] }) {
  const link = "underline decoration-2 underline-offset-8 transition hover:text-white";
  return (
    <footer id="contact" className="relative overflow-clip pt-28 text-onred">
      <div aria-hidden className="footer-wave h-[60px]" />
      <div className="-mt-px bg-red">
        <div className="shell pt-12 lg:pt-20">
          <h2 className="font-display text-[clamp(72px,15.5vw,236px)] font-black uppercase leading-[0.87]">
            {contact.heading}
          </h2>
          <div className="mt-14 grid gap-10 lg:mt-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <a
              href={`mailto:${contact.email}`}
              className="w-fit text-[clamp(34px,5.6vw,80px)] font-semibold leading-none tracking-[-0.04em] transition hover:text-white"
            >
              {contact.email}
            </a>
            <ul className="flex flex-wrap gap-x-9 gap-y-4 text-lg font-medium lg:justify-end">
              <li>
                <a href={`tel:${contact.phone}`} className={link}>
                  {contact.phone}
                </a>
              </li>
              {contact.links.map(({ label, href }) => (
                <li key={label}>
                  <a href={href} className={link}>
                    {label}
                  </a>
                </li>
              ))}
              {(contact.location || contact.clock) && (
                <li>
                  {contact.location}
                  {contact.clock && <LocalTime timeZone={contact.timeZone} className="ml-3" />}
                </li>
              )}
            </ul>
          </div>
          <p className="mt-20 flex justify-between gap-6 pb-28 text-sm lg:pb-10 lg:pr-20 font-medium lg:mt-28">
            <span>{contact.copyright}</span>
            <a href="#top" className={link}>
              Back to top
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
