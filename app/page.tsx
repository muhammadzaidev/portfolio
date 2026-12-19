import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { ChatBot } from "./components/chat-bot";
import { FloodTitle } from "./components/flood-title";
import { Preloader } from "./components/preloader";
import { ProjectForm } from "./components/project-form";
import { ReviewSlider } from "./components/review-slider";
import { SiteNav } from "./components/site-nav";
import { Icon, Spark } from "./components/svg-icons";
import {
  contact,
  experience,
  faqs,
  hero,
  processSteps,
  projects,
  quote,
  rating,
  reasons,
  services,
  skills,
  stats,
} from "./content";

export default function Home() {
  return (
    <>
      <Preloader />
      <SiteNav />
      <Hero />
      <main>
        <Statement />
        <Projects />
        <Services />
        <Process />
        <WhyMe />
        <Reviews />
        <FaqAndForm />
      </main>
      <Contact />
      <ChatBot />
    </>
  );
}

function BigHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="reveal text-balance font-display text-[clamp(52px,8.5vw,128px)] font-black uppercase leading-[0.9]">
      {children}
    </h2>
  );
}

function Hero() {
  return (
    <header id="top" className="relative isolate overflow-clip">
      <div className="relative mx-auto max-w-[1440px] px-5 pt-24 lg:h-[clamp(760px,100svh,1000px)] lg:px-10 lg:pt-0">
        <div className="drift-title absolute inset-x-5 top-24 -z-20 lg:inset-x-10">
          <FloodTitle text="PORTFOLIO" className="w-full" />
        </div>
        {/* Darkens the bottom of the letters so the text over them stays readable */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-[15] hidden h-[62%] bg-linear-to-t from-ink from-35% to-transparent lg:block" />

        <div className="drift-photo relative -z-10 lg:absolute lg:inset-x-0 lg:bottom-0">
          <Image
            src="/images/zaid.png"
            alt="Muhammad Zaid"
            width={870}
            height={1080}
            preload
            sizes="(min-width: 1024px) 660px, 90vw"
            className="hero-photo mx-auto w-[92%] max-w-[480px] pt-6 [mask-image:linear-gradient(#000_65%,transparent)] lg:h-[clamp(620px,84svh,820px)] lg:w-auto lg:max-w-none lg:pt-0"
          />
        </div>

        <div className="hero-intro hero-stagger relative -mt-40 lg:absolute lg:bottom-12 lg:left-10 lg:mt-0 lg:w-[430px]">
          <p className="font-script text-6xl leading-none lg:text-7xl">Hello, I’m</p>
          <h1 className="hero-name mt-1 font-display text-[clamp(52px,18.6vw,96px)] font-black uppercase leading-[0.88] xl:text-[116px]">
            {hero.firstName}
            <br />
            {hero.lastName}
          </h1>
          <p className="mt-5 max-w-[340px] text-lg leading-snug text-soft">
            {hero.role}. {hero.tagline}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href="#start" className="btn px-7 py-4">
              Start a project
            </a>
            <a href="#projects" className="underline decoration-red decoration-2 underline-offset-8 transition hover:text-red">
              See my work
            </a>
          </div>
        </div>

        <dl className="hero-stagger mt-12 flex justify-between gap-5 pb-6 lg:absolute lg:bottom-28 lg:right-10 lg:mt-0 lg:flex-col lg:gap-6 lg:pb-0 min-[87.5rem]:flex-row min-[87.5rem]:gap-9">
          {stats.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-2">
              <dt className="max-w-[80px] text-sm leading-snug text-soft">{label}</dt>
              <dd className="font-display text-[clamp(44px,14vw,64px)] font-black leading-none">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

/** A paragraph whose words light up one by one while it scrolls past. */
function Statement() {
  const words = hero.text.split(" ");
  const half = Math.ceil(skills.length / 2);
  return (
    <section aria-label="About me" className="overflow-x-clip py-28 lg:py-44">
      <div className="shell">
        <p className="statement max-w-[1100px] text-[clamp(30px,4.7vw,66px)] font-medium leading-[1.14] tracking-[-0.03em]">
          {words.map((word, i) => (
            <span key={i} style={{ "--p": i / words.length } as CSSProperties}>
              {word}{" "}
            </span>
          ))}
        </p>
      </div>

      <h2 className="sr-only">Skills</h2>
      <div className="mt-24 font-display text-[clamp(52px,8vw,124px)] font-black uppercase leading-[0.95] lg:mt-36">
        {[skills.slice(0, half), skills.slice(half)].map((row, i) => (
          <ul key={i} className={`drift-row px-5 ${i ? "drift-back text-fg/50" : ""}`}>
            {row.map((skill) => (
              <li key={skill} className="flex items-center gap-[0.3em]">
                {skill}
                <Spark className="size-[0.35em] text-red" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

function Projects() {
  const panel =
    "group relative flex h-[min(80svh,540px)] flex-col overflow-clip rounded-[28px] shadow-[0_-20px_60px_rgb(0_0_0/var(--shade))] lg:h-[min(80svh,740px)] lg:rounded-[40px]";
  return (
    <section id="projects" className="shell py-24 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <BigHeading>
          Selected <span className="text-red">work</span>
        </BigHeading>
        <a
          href="https://zaids.dev/portfolio/"
          className="mb-2 underline decoration-red decoration-2 underline-offset-8 transition hover:text-red"
        >
          View all projects
        </a>
      </div>

      {/* Each panel sticks, so the next one slides over it */}
      <ul className="mt-14 grid gap-6 lg:mt-20">
        {projects.map((project, i) => (
          <li key={project.href} className="sticky" style={{ top: 88 + i * 14 }}>
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${panel} text-black`}
              style={{ background: project.color }}
            >
              <PanelText title={project.title} text={project.category} action="Visit site" />
              {project.shots ? (
                <LivePreview {...project.shots} />
              ) : (
                // The mockup's white backdrop takes on the panel colour, and its grey floor runs on to the left
                <span className="absolute -right-[5%] bottom-0 block w-[112%] mix-blend-multiply md:right-0 md:w-[76%] lg:w-[70%]">
                  <Image
                    src={project.image}
                    alt=""
                    width={1080}
                    height={725}
                    sizes="(min-width: 1024px) 960px, 112vw"
                    className="w-full"
                  />
                  <span className="absolute bottom-0 right-full h-[33.9%] w-full bg-[rgb(217_217_217)]" />
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function PanelText({ title, text, action }: { title: string; text: string; action: string }) {
  return (
    <span className="relative z-10 flex items-start justify-between gap-5 p-7 lg:h-full lg:w-[36%] lg:flex-col lg:p-12">
      <span>
        <span className="block font-display text-[clamp(52px,7.4vw,112px)] font-black uppercase leading-[0.88]">{title}</span>
        <span className="mt-4 block text-lg leading-snug lg:text-xl">{text}</span>
      </span>
      <span className="hidden items-center gap-3 rounded-full bg-black px-6 py-4 font-medium text-white transition-all duration-300 group-hover:gap-5 lg:inline-flex">
        {action}
        <Icon name="arrow" />
      </span>
      <Icon name="arrow" className="mt-2 size-8 -rotate-45 lg:hidden" />
    </span>
  );
}

/** Real screenshots of the site: the page scrolls by itself inside a browser window. */
function LivePreview({ desktop, phone }: { desktop: string; phone: string }) {
  return (
    <span aria-hidden className="absolute inset-x-6 bottom-0 top-[42%] lg:left-[38%] lg:right-12 lg:top-14">
      <span className="preview-window absolute inset-0 overflow-clip rounded-t-2xl bg-white shadow-[0_30px_80px_rgb(0_0_0/0.35)]">
        <span className="relative z-10 flex h-8 items-center gap-1.5 bg-[#171717] px-4">
          <span className="size-2.5 rounded-full bg-red" />
          <span className="size-2.5 rounded-full bg-neutral-500" />
          <span className="size-2.5 rounded-full bg-neutral-600" />
        </span>
        <span className="preview-view absolute inset-x-0 bottom-0 top-8 block">
          <Image
            src={desktop}
            alt=""
            width={1440}
            height={3230}
            sizes="(min-width: 1024px) 900px, 100vw"
            className="preview-page w-full"
          />
        </span>
      </span>
      <span className="absolute -bottom-10 right-4 z-20 w-[26%] max-w-[190px] overflow-clip rounded-[22px] border-[5px] border-[#171717] bg-white shadow-[0_30px_60px_rgb(0_0_0/0.4)] transition duration-700 ease-out group-hover:-translate-y-8 lg:-left-16 lg:right-auto lg:rounded-[30px] lg:border-[7px]">
        <Image src={phone} alt="" width={780} height={1690} sizes="200px" className="w-full" />
      </span>
    </span>
  );
}

function Services() {
  return (
    <section id="services" className="py-24 lg:py-32">
      <div className="shell">
        <BigHeading>
          What I can <span className="text-red">do for you</span>
        </BigHeading>
      </div>
      <ul className="service-list mt-14 lg:mt-20">
        {services.map(({ icon, title, text }) => (
          <li key={title}>
            <a href="#start" className="fill-card group block">
              <span className="shell grid items-center gap-x-10 gap-y-4 py-9 lg:grid-cols-[1.35fr_1fr_auto] lg:py-11">
                <h3 className="font-display text-[clamp(46px,6.6vw,100px)] font-black uppercase leading-[0.9] transition-transform duration-500 lg:group-hover:translate-x-4">
                  {title}
                </h3>
                <p className="max-w-[440px] text-lg leading-relaxed text-soft transition-colors group-hover:text-white">
                  {text}
                </p>
                <Icon name={icon} className="hidden size-16 text-red transition duration-500 group-hover:-rotate-6 group-hover:text-white lg:block" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Process() {
  return (
    <section className="shell py-24 lg:py-32">
      <BigHeading>
        From idea <span className="text-red">to launch</span>
      </BigHeading>
      <ol className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
        {processSteps.map(({ title, text }, i) => (
          <li key={title}>
            {/* The number fills with water as it scrolls into view */}
            <span
              aria-hidden
              className="fill-number block w-fit pr-2 font-display text-[200px] font-black leading-[0.86] lg:text-[clamp(200px,20vw,290px)]"
              style={{ "--i": i } as CSSProperties}
            >
              {i + 1}
            </span>
            <h3 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h3>
            <p className="mt-2 max-w-[280px] leading-relaxed text-soft">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function WhyMe() {
  const tile = "reveal rounded-[28px] p-8 lg:rounded-[40px] lg:p-12";
  return (
    <section id="why" className="shell py-24 lg:py-32">
      <BigHeading>
        Built to look good. <span className="text-red">Made to grow your business.</span>
      </BigHeading>

      <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-12">
        <CodeCard />

        <div className={`${tile} flex flex-col justify-between gap-12 bg-red text-black lg:col-span-5`}>
          <p className="text-3xl font-medium leading-[1.15] tracking-tight lg:text-[40px]">{quote}</p>
          <div className="flex items-end justify-between gap-6">
            <p className="font-script text-8xl leading-[0.8]">Zaid</p>
            <a href="#contact" aria-label="Go to contact" className="grid size-16 place-items-center rounded-full bg-black text-white transition hover:scale-110">
              <Icon name="arrow" className="size-6" />
            </a>
          </div>
        </div>

        <div className={`${tile} bg-surface lg:col-span-5`}>
          {experience.map(({ role, company, period, text }) => (
            <div key={company} className="flex h-full flex-col justify-between gap-10">
              <p className="text-soft">
                {company}, {period}
              </p>
              <div>
                <h3 className="text-3xl font-medium leading-[1.15] tracking-tight">{role}</h3>
                <p className="mt-4 leading-relaxed text-soft">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <ul className={`${tile} grid gap-x-10 gap-y-9 bg-surface sm:grid-cols-2 lg:col-span-7`}>
          {reasons.map(({ title, text }) => (
            <li key={title}>
              <Spark className="twinkle size-6 text-red" />
              <h3 className="mt-4 text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 leading-relaxed text-soft">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A code editor window that introduces Zaid the way a developer would. */
function CodeCard() {
  const key = "text-muted";
  const value = "text-code";
  return (
    <div className="reveal overflow-clip rounded-[28px] bg-surface lg:col-span-7 lg:rounded-[40px]">
      <div aria-hidden className="flex items-center gap-2 bg-fg/4 px-8 py-5 lg:px-12">
        <span className="size-3 rounded-full bg-red" />
        <span className="size-3 rounded-full bg-neutral-600" />
        <span className="size-3 rounded-full bg-neutral-700" />
        <span className="ml-3 font-mono text-sm text-muted">zaid.ts</span>
      </div>
      <pre className="whitespace-pre-wrap p-8 font-mono text-[13px] leading-7 sm:text-base sm:leading-8 lg:px-12 lg:py-10">
        <code>
          <span className="text-keyword">const</span> developer = {"{\n"}
          <span className={key}>{"  name: "}</span>
          <span className={value}>{`"${hero.firstName} ${hero.lastName}"`}</span>
          {",\n"}
          <span className={key}>{"  based: "}</span>
          <span className={value}>{`"${contact.location}"`}</span>
          {",\n"}
          <span className={key}>{"  builds: "}</span>
          {"[\n"}
          {services.map(({ title }) => (
            <span key={title}>
              <span className={value}>{`    "${title}"`}</span>
              {",\n"}
            </span>
          ))}
          {"  ],\n"}
          <span className={key}>{"  openToWork: "}</span>
          <span className="text-keyword">true</span>
          {",\n};\n\n"}
          developer.<span className={value}>startProject</span>(you);
          <span aria-hidden className="caret ml-1 inline-block h-5 w-2.5 translate-y-1 bg-red" />
        </code>
      </pre>
    </div>
  );
}

function Reviews() {
  return (
    <section id="reviews" className="py-24 lg:py-32">
      <div className="shell flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <BigHeading>
          Clients <span className="text-red">say it best</span>
        </BigHeading>
        <p className="reveal flex items-end gap-4 pb-1">
          <span className="font-display text-7xl font-black leading-[0.8]">{rating}</span>
          <span className="leading-tight text-soft">
            out of 5,
            <br />
            rated by clients
          </span>
        </p>
      </div>
      <ReviewSlider />
    </section>
  );
}

function FaqAndForm() {
  return (
    <section className="shell grid items-start gap-24 py-24 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-32">
      <div id="start" className="scroll-mt-28 lg:order-2">
        <h2 className="reveal text-balance font-display text-[clamp(52px,6.4vw,96px)] font-black uppercase leading-[0.9]">
          Tell me <span className="text-red">your idea</span>
        </h2>
        <div className="mt-10">
          <ProjectForm />
        </div>
      </div>
      <div id="faq" className="scroll-mt-28">
        <h2 className="reveal text-balance font-display text-[clamp(52px,6.4vw,96px)] font-black uppercase leading-[0.9]">
          Questions, <span className="text-red">answered</span>
        </h2>
        <div className="mt-8">
          {faqs.map(({ question, answer }, i) => (
            <details key={question} name="faq" open={i === 0} className="group border-b border-line last:border-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-xl font-medium tracking-tight transition hover:text-red [&::-webkit-details-marker]:hidden">
                {question}
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface transition duration-300 group-open:rotate-45 group-open:bg-red group-open:text-black">
                  <Icon name="plus" />
                </span>
              </summary>
              <p className="max-w-[520px] pb-7 text-lg leading-relaxed text-soft">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** The water wins: the page ends fully flooded. */
function Contact() {
  const link = "underline decoration-2 underline-offset-8 transition hover:text-white";
  return (
    <footer id="contact" className="relative overflow-clip pt-28 text-black">
      <div aria-hidden className="footer-wave h-[60px]" />
      <div className="-mt-px bg-red">
        <div className="shell pt-12 lg:pt-20">
          <h2 className="font-display text-[clamp(72px,15.5vw,236px)] font-black uppercase leading-[0.87]">
            Let’s work together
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
              <li>
                <a href={contact.linkedin} className={link}>
                  LinkedIn
                </a>
              </li>
              <li>{contact.location}</li>
            </ul>
          </div>
          <p className="mt-20 flex justify-between gap-6 pb-28 text-sm lg:pb-10 lg:pr-20 font-medium lg:mt-28">
            <span>© 2026 Zaids Dev</span>
            <a href="#top" className={link}>
              Back to top
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
