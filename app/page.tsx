import Image from "next/image";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { ChatBot } from "./components/chat-bot";
import { HeroTitle } from "./components/hero-title";
import { LocalTime } from "./components/local-time";
import { Preloader } from "./components/preloader";
import { ProjectForm } from "./components/project-form";
import { ReviewSlider } from "./components/review-slider";
import { SiteNav } from "./components/site-nav";
import { Icon, Spark } from "./components/svg-icons";
import {
  chat,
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
  statement,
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
        <Experience />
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
          <HeroTitle text="PORTFOLIO" className="w-full" />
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
          <p className="mt-4 flex items-center gap-2.5 text-soft">
            <Icon name="clock" className="size-5 text-red" />
            <span>
              {contact.city} time <LocalTime className="font-semibold text-fg" />
            </span>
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

/** A poster-sized sentence that holds still while its words and pictures light up. */
function Statement() {
  const half = Math.ceil(skills.length / 2);
  type Part = { word: string; red?: boolean } | { image: string; portrait?: boolean };
  // One entry per word or picture, so each can light up in turn.
  const parts = statement.flatMap((part): Part[] =>
    "image" in part ? [part] : part.text.split(" ").map((word) => ({ word, red: part.red })),
  );
  return (
    <section aria-label="About me" className="overflow-x-clip pb-28 lg:pb-40">
      <div className="statement">
        <div className="statement-pin shell flex items-center pb-6 pt-24">
          <p className="statement-text font-display font-black uppercase leading-[0.98]">
            {parts.map((part, i) => {
              const style = { "--p": i / parts.length } as CSSProperties;
              return "image" in part ? (
                <Fragment key={i}>
                  <span
                    style={style}
                    className={`statement-image relative inline-block h-[0.76em] overflow-hidden rounded-full ring-1 ring-fg/20 ${part.portrait ? "w-[1.35em] bg-red" : "w-[1.9em] bg-white"}`}
                  >
                    <Image
                      src={part.image}
                      alt=""
                      fill
                      sizes="300px"
                      className={`object-cover ${part.portrait ? "object-top" : "object-[50%_8%]"}`}
                    />
                  </span>{" "}
                </Fragment>
              ) : (
                <span key={i} style={style} className={`statement-word ${part.red ? "text-red" : ""}`}>
                  {part.word}{" "}
                </span>
              );
            })}
          </p>
        </div>
      </div>

      <h2 className="sr-only">Skills</h2>
      <div className="mt-12 font-display text-[clamp(52px,8vw,124px)] font-black uppercase leading-[0.95] lg:mt-16">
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

/** The current job, in the colours of the company's logo. */
function Experience() {
  const { years, role, company, logo, place, period, text } = experience;
  return (
    <section id="experience" className="shell py-24 lg:py-32">
      <BigHeading>
        Work <span className="text-red">experience</span>
      </BigHeading>
      <div className="reveal relative isolate mt-14 overflow-clip rounded-[28px] bg-[#1d1030] p-7 text-white lg:mt-20 lg:min-h-[640px] lg:rounded-[40px] lg:p-12">
        {/* A giant version of the logo's disc rises behind the years */}
        <div
          aria-hidden
          className="job-disc absolute -bottom-[150px] -right-[110px] -z-10 size-[440px] rounded-full bg-linear-to-t from-[#203058] via-[#5c2a68] to-[#b8327f] lg:-bottom-[150px] lg:-right-[90px] lg:size-[700px]"
        />

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <div className="flex items-center gap-5">
            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-white lg:size-28">
              <Image src={logo} alt={`${company} logo`} width={137} height={136} className="size-[84%]" />
            </span>
            <p className="text-lg leading-snug text-white/80">
              <span className="block text-2xl font-semibold tracking-tight text-white lg:text-3xl">{company}</span>
              {place}
            </p>
          </div>
          <p className="flex items-center gap-3 text-lg lg:self-start lg:pt-3">
            <span aria-hidden className="size-2.5 rounded-full bg-[#ff6fb5]" />
            {period}
          </p>
        </div>

        <h3 className="mt-14 font-display text-[clamp(72px,12.5vw,190px)] font-black uppercase leading-[0.85] lg:mt-20 lg:max-w-[5em]">
          {role}
        </h3>
        <p className="mt-7 max-w-[500px] text-lg leading-relaxed text-white/80">{text}</p>

        <p className="mt-16 flex flex-col items-end text-right lg:absolute lg:bottom-12 lg:right-16 lg:mt-0">
          <span className="font-display text-[190px] font-black leading-[0.78] lg:text-[clamp(300px,27vw,390px)]">{years}</span>
          <span className="mt-5 text-xl font-medium tracking-tight lg:mt-8 lg:text-2xl">years and counting</span>
        </p>
      </div>
    </section>
  );
}

function Services() {
  // Each service shows a small picture of the thing itself.
  const visuals = { browser: <BrowserVisual />, cart: <StoreVisual />, chat: <ChatVisual />, shield: <CareVisual /> };
  return (
    <section id="services" className="shell py-24 lg:py-32">
      <BigHeading>
        What I can <span className="text-red">do for you</span>
      </BigHeading>
      <ul className="mt-14 grid grid-cols-1 gap-5 lg:mt-20 lg:grid-cols-12">
        {services.map(({ icon, title, text }, i) => {
          const wide = i % 4 === 0 || i % 4 === 3;
          return (
            <li key={title} className={`reveal ${wide ? "lg:col-span-7" : "lg:col-span-5"}`}>
              <a
                href="#start"
                className={`fill-card group flex h-full flex-col rounded-[28px] lg:rounded-[40px] ${i === 0 ? "bg-red text-black" : "bg-surface"}`}
              >
                <span className="flex items-start justify-between gap-5 p-7 pb-0 lg:p-10 lg:pb-8">
                  <span className="transition-colors duration-300 group-hover:text-white">
                    <h3 className="font-display text-[clamp(44px,4.6vw,76px)] font-black uppercase leading-[0.9]">{title}</h3>
                    <p className={`mt-4 max-w-[460px] text-lg leading-relaxed transition-colors duration-300 group-hover:text-white ${i === 0 ? "" : "text-soft"}`}>
                      {text}
                    </p>
                  </span>
                  <span className={`hidden size-12 shrink-0 place-items-center rounded-full transition duration-500 sm:grid group-hover:-rotate-45 group-hover:bg-white group-hover:text-black lg:size-14 ${i === 0 ? "bg-black text-white" : "bg-red text-black"}`}>
                    <Icon name="arrow" />
                  </span>
                </span>
                <span aria-hidden className={`relative mt-8 block lg:mt-auto lg:h-[330px] ${icon === "chat" ? "h-[330px]" : "h-[270px]"}`}>
                  {visuals[icon]}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BrowserVisual() {
  return (
    <span className="absolute inset-x-7 bottom-0 top-2 overflow-clip rounded-t-2xl bg-white shadow-[0_20px_60px_rgb(0_0_0/0.3)] transition duration-700 ease-out group-hover:-translate-y-3 lg:inset-x-10">
      <span className="flex h-8 items-center gap-1.5 bg-[#171717] px-4">
        <span className="size-2.5 rounded-full bg-red" />
        <span className="size-2.5 rounded-full bg-neutral-500" />
        <span className="size-2.5 rounded-full bg-neutral-600" />
      </span>
      <Image src="/images/fisio-desktop.webp" alt="" width={1440} height={3230} sizes="(min-width: 1024px) 720px, 90vw" className="w-full" />
    </span>
  );
}

function StoreVisual() {
  return (
    <span className="absolute inset-0 overflow-clip">
      <span className="absolute left-1/2 top-2 w-[210px] -translate-x-1/2 overflow-clip rounded-[34px] border-[7px] border-[#171717] bg-white transition duration-700 ease-out group-hover:-translate-y-3 lg:w-[250px]">
        <Image src="/images/skinnuit-phone.webp" alt="" width={780} height={1690} sizes="250px" className="w-full" />
      </span>
      <span className="absolute left-[calc(50%+62px)] top-20 grid size-20 place-items-center rounded-full bg-red text-black shadow-[0_16px_40px_rgb(0_0_0/0.3)] transition duration-700 ease-out group-hover:scale-110 lg:left-[calc(50%+82px)] lg:size-24">
        <Icon name="cart" className="size-9" />
      </span>
    </span>
  );
}

function ChatVisual() {
  return (
    <span className="absolute inset-x-7 bottom-7 flex flex-col gap-3 text-base leading-snug text-fg lg:inset-x-10 lg:bottom-10">
      <span className="max-w-[88%] self-end rounded-3xl rounded-br-md bg-red px-5 py-3.5 text-black">{chat.suggestions[0]}</span>
      <span className="max-w-[88%] self-start rounded-3xl rounded-bl-md bg-ink px-5 py-3.5">A standard business site usually takes 1-2 weeks.</span>
      <span className="max-w-[88%] self-end rounded-3xl rounded-br-md bg-red px-5 py-3.5 text-black">{chat.suggestions[1]}</span>
      <span className="flex gap-1.5 self-start rounded-3xl rounded-bl-md bg-ink px-5 py-4">
        {[0, 1, 2].map((i) => (
          <span key={i} className="chat-dot size-2 rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </span>
    </span>
  );
}

function CareVisual() {
  return (
    <span className="absolute inset-x-7 bottom-7 grid gap-3 text-fg lg:inset-x-10 lg:bottom-10">
      {["Regular updates", "Security checks", "Speed optimization"].map((job) => (
        <span key={job} className="flex items-center justify-between gap-5 rounded-2xl bg-ink px-5 py-4 text-lg font-medium lg:px-7 lg:py-5 lg:text-xl">
          {job}
          <span className="flex h-8 w-14 shrink-0 justify-end rounded-full bg-red p-1">
            <span className="size-6 rounded-full bg-white" />
          </span>
        </span>
      ))}
    </span>
  );
}

/** One website, from notes to live. On large screens the window holds still and each stage floods over the last. */
function Process() {
  const stages = [
    { tab: "notes", view: <NotesStage /> },
    { tab: "wireframe", view: <WireframeStage /> },
    { tab: "index.html", view: <CodeStage /> },
    { tab: "skinnuit.com", view: <LiveStage /> },
  ];
  return (
    <section className="shell py-24 lg:py-32">
      <BigHeading>
        From idea <span className="text-red">to launch</span>
      </BigHeading>
      <div className="process mt-14 lg:mt-20">
        <ol className="process-pin grid gap-x-8 gap-y-16 md:grid-cols-2">
          {processSteps.map(({ title, text }, i) => {
            const style = { "--i": i } as CSSProperties;
            return (
              <li key={title} className="reveal flex flex-col justify-between gap-7">
                <div className="process-text" style={style}>
                  <h3 className="process-title flex items-baseline gap-[0.28em] font-display text-[64px] font-black uppercase leading-[0.9]">
                    <span className="text-red">{i + 1}</span>
                    {title}
                  </h3>
                  <p className="mt-3 max-w-[380px] text-lg leading-snug text-soft">{text}</p>
                </div>
                <div
                  aria-hidden
                  style={style}
                  className="process-window @container flex aspect-[1/0.92] min-h-0 flex-col overflow-clip rounded-[22px] bg-[#171717] lg:rounded-[32px]"
                >
                  <div className="flex h-10 shrink-0 items-center gap-2 px-5 text-sm text-neutral-300 lg:h-12">
                    <span className="size-2.5 rounded-full bg-red" />
                    <span className="size-2.5 rounded-full bg-neutral-500" />
                    <span className="size-2.5 rounded-full bg-neutral-600" />
                    <span className="ml-3">{stages[i].tab}</span>
                  </div>
                  <div className="relative min-h-0 flex-1 overflow-clip">{stages[i].view}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function NotesStage() {
  return (
    <div className="flex h-full flex-col justify-evenly bg-red px-[8cqw] py-[4cqw] font-script text-[13.5cqw] leading-[0.95] text-black">
      <p>Who is it for?</p>
      <p className="pl-[12cqw]">What must it do?</p>
      <p>When do we launch?</p>
    </div>
  );
}

/** Drawn over the same spots as the finished page, so the two line up. */
function WireframeStage() {
  return (
    <div className="h-full bg-white">
      <svg viewBox="0 0 1000 1000" className="w-full font-sans text-[26px] font-medium" fill="none" stroke="#9a9aa1" strokeWidth={2.5}>
        <path d="M0 34H1000M0 140H1000M0 193H1000M0 630H1000" />
        <circle cx={107} cy={87} r={34} />
        <rect x={220} y={68} width={473} height={38} rx={19} />
        <rect x={769} y={71} width={158} height={32} rx={4} />
        <path d="M84 167h30M136 167h70M232 167h26M280 167h90M392 167h52M466 167h50M536 167h62" strokeWidth={9} stroke="#c9c9cf" />
        <rect x={505} y={222} width={420} height={380} rx={6} />
        <path d="M505 222l420 380M925 222L505 602" strokeWidth={1.5} />
        <rect x={73} y={324} width={230} height={28} rx={14} />
        <path d="M73 382h188M73 410h248" strokeWidth={20} stroke="#3c3c42" />
        <rect x={73} y={468} width={151} height={32} rx={4} fill="#f0241f" stroke="none" />
        <path d="M419 665h162" strokeWidth={14} stroke="#3c3c42" />
        {[146, 382, 618, 854].map((x) => (
          <rect key={x} x={x - 96} y={722} width={192} height={220} rx={10} />
        ))}
        <g fill="#c8130e" stroke="none">
          <text x={149} y={96}>Logo</text>
          <text x={408} y={96}>Search</text>
          <text x={340} y={408}>Headline</text>
          <text x={240} y={493}>Button</text>
          <text x={677} y={290}>Photo</text>
        </g>
      </svg>
    </div>
  );
}

function CodeStage() {
  const tag = "text-[#ff8a80]";
  const name = "text-neutral-400";
  const value = "text-[#f3d9a4]";
  return (
    <pre className="h-full bg-[#101010] px-[6cqw] py-[5cqw] font-mono text-[2.75cqw] leading-[1.95] text-white">
      <span className={tag}>{"<header>\n"}</span>
      <span className={tag}>{"  <img "}</span>
      <span className={name}>alt=</span>
      <span className={value}>{'"Skin Nuit"'}</span>
      <span className={tag}>{">\n  <input "}</span>
      <span className={name}>placeholder=</span>
      <span className={value}>{'"Search for products"'}</span>
      <span className={tag}>{">\n</header>\n\n<section "}</span>
      <span className={name}>class=</span>
      <span className={value}>{'"hero"'}</span>
      <span className={tag}>{">\n  <h1>"}</span>
      Elevate your skincare rituals
      <span className={tag}>{"</h1>\n  <a "}</span>
      <span className={name}>href=</span>
      <span className={value}>{'"/shop"'}</span>
      <span className={tag}>{">"}</span>
      View newly launched
      <span className={tag}>{"</a>\n</section>\n\n"}</span>
      {"@media (width < 768px) {\n"}
      <span className={tag}>{"  .hero "}</span>
      {"{ "}
      <span className={name}>grid-template-columns: </span>
      <span className={value}>1fr</span>
      {"; }\n}"}
      <span className="ml-1 inline-block h-[1.2em] w-[0.6em] translate-y-[0.2em] bg-red" />
    </pre>
  );
}

function LiveStage() {
  return (
    <div className="h-full bg-white">
      <Image src="/images/skinnuit-desktop.webp" alt="" width={1440} height={3230} sizes="(min-width: 1024px) 820px, 90vw" className="w-full" />
      <ul className="absolute bottom-[4cqw] right-[4cqw] grid gap-[1.6cqw] rounded-[3cqw] bg-black px-[4cqw] py-[3.2cqw] text-[max(14px,2.5cqw)] font-medium leading-tight text-white shadow-[0_20px_50px_rgb(0_0_0/0.35)]">
        {["Updates", "Security checks", "Help after launch"].map((job) => (
          <li key={job} className="flex items-center gap-[2cqw]">
            <Icon name="shield" className="size-[max(18px,3.6cqw)] text-red" />
            {job}
          </li>
        ))}
      </ul>
    </div>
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

        <ul className={`${tile} grid gap-x-10 gap-y-9 bg-surface sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4`}>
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
              <li>
                {contact.location}
                <LocalTime className="ml-3" />
              </li>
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
