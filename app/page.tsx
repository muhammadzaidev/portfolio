import Image from "next/image";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { PostCard } from "./components/blog";
import { ChatBot } from "./components/chat-bot";
import { Footer } from "./components/footer";
import { HeroTitle } from "./components/hero-title";
import { LocalTime } from "./components/local-time";
import { Preloader } from "./components/preloader";
import { ProjectForm } from "./components/project-form";
import { ReviewSlider } from "./components/review-slider";
import { SiteGate } from "./components/site-gate";
import { SiteNav } from "./components/site-nav";
import { Icon, Spark } from "./components/svg-icons";
import type { Content } from "./content";
import { getContent, getPosts, type Post } from "./lib/data";
import { menuLinks, startLink } from "./lib/links";

export default async function Home() {
  const [content, posts] = await Promise.all([getContent(), getPosts()]);
  const { hero, contact, services, faq, form, chat, site } = content;
  const start = startLink(content);
  const sections: Record<string, ReactNode> = {
    about: <Statement about={content.about} />,
    projects: <Projects projects={content.projects} />,
    experience: <Experience experience={content.experience} />,
    services: <Services services={services} chat={chat} start={start} />,
    process: <Process process={content.process} />,
    why: <WhyMe why={content.why} hero={hero} contact={contact} services={services} />,
    reviews: <Reviews reviews={content.reviews} />,
    blog: <Blog blog={content.blog} posts={posts} />,
    faq: <FaqAndForm faq={faq} form={form} services={services} contact={contact} />,
  };
  const { seo } = content;
  // Tells Google who the site belongs to, and what it does.
  const data = [
    { "@context": "https://schema.org", "@type": "WebSite", name: site.title, url: seo.siteUrl },
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: `${hero.firstName} ${hero.lastName}`.trim(),
      jobTitle: hero.role,
      url: seo.siteUrl,
      email: contact.email ? `mailto:${contact.email}` : undefined,
      address: contact.location ? { "@type": "PostalAddress", addressLocality: contact.location } : undefined,
      sameAs: contact.links.map(({ href }) => href).filter((href) => href.startsWith("http")),
    },
  ];
  return (
    <SiteGate>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      {site.preloader && <Preloader word={site.logo} role={hero.role} />}
      <SiteNav logo={site.logo} button={site.button} links={menuLinks(content, posts.length > 0)} start={start} />
      <Hero hero={hero} contact={contact} start={start} />
      <main>
        {content.layout.sections
          .filter(({ visible }) => visible)
          .map(({ id }) => (
            <Fragment key={id}>{sections[id]}</Fragment>
          ))}
      </main>
      <Footer contact={contact} />
      {chat.on && <ChatBot chat={chat} name={hero.lastName || hero.firstName} phone={contact.phone} start={start} />}
    </SiteGate>
  );
}

/** Latest posts. Hidden until the first one is published. */
function Blog({ blog, posts }: { blog: Content["blog"]; posts: Post[] }) {
  if (!posts.length) return null;
  return (
    <section id="blog" className="shell py-24 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <BigHeading>
          {blog.heading} <span className="text-red">{blog.headingRed}</span>
        </BigHeading>
        <a href="/blog" className="mb-2 underline decoration-red decoration-2 underline-offset-8 transition hover:text-red">
          Read all posts
        </a>
      </div>
      <ul className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-20 lg:grid-cols-3">
        {posts.slice(0, 3).map((post) => (
          <li key={post.id} className="reveal">
            <PostCard post={post} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function BigHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="reveal text-balance font-display text-[clamp(52px,8.5vw,128px)] font-black uppercase leading-[0.9]">
      {children}
    </h2>
  );
}

function Hero({ hero, contact, start }: { hero: Content["hero"]; contact: Content["contact"]; start: string }) {
  return (
    <header id="top" className="relative isolate overflow-clip">
      <div className="relative mx-auto max-w-[1440px] px-5 pt-24 lg:h-[clamp(760px,100svh,1000px)] lg:px-10 lg:pt-0">
        <div className="drift-title absolute inset-x-5 top-24 -z-20 lg:inset-x-10">
          {hero.word && <HeroTitle text={hero.word} className="w-full" />}
        </div>
        {/* Darkens the bottom of the letters so the text over them stays readable */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-[15] hidden h-[62%] bg-linear-to-t from-ink from-35% to-transparent lg:block" />

        <div className="drift-photo relative -z-10 lg:absolute lg:inset-x-0 lg:bottom-0">
          <Image
            src={hero.photo}
            alt={`${hero.firstName} ${hero.lastName}`.trim()}
            width={870}
            height={1080}
            preload
            sizes="(min-width: 1024px) 660px, 90vw"
            className="hero-photo mx-auto w-[92%] max-w-[480px] pt-6 [mask-image:linear-gradient(#000_65%,transparent)] lg:h-[clamp(620px,84svh,820px)] lg:w-auto lg:max-w-none lg:pt-0"
          />
        </div>

        <div className="hero-intro hero-stagger relative -mt-40 lg:absolute lg:bottom-12 lg:left-10 lg:mt-0 lg:w-[430px]">
          <p className="font-script text-6xl leading-none lg:text-7xl">{hero.greeting}</p>
          <h1 className="hero-name mt-1 font-display text-[clamp(52px,18.6vw,96px)] font-black uppercase leading-[0.88] xl:text-[116px]">
            {hero.firstName}
            <br />
            {hero.lastName}
          </h1>
          <p className="mt-5 max-w-[340px] text-lg leading-snug text-soft">
            {hero.role}. {hero.tagline}
          </p>
          {contact.clock && (
          <p className="mt-4 flex items-center gap-2.5 text-soft">
            <Icon name="clock" className="size-5 text-red" />
            <span>
              {contact.city} time <LocalTime timeZone={contact.timeZone} className="font-semibold text-fg" />
            </span>
          </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
            <a href={start} className="btn px-7 py-4">
              {hero.primaryButton}
            </a>
            {hero.secondaryButton && (
              <a href="#projects" className="underline decoration-red decoration-2 underline-offset-8 transition hover:text-red">
                {hero.secondaryButton}
              </a>
            )}
          </div>
        </div>

        <dl className="hero-stagger mt-12 flex justify-between gap-5 pb-6 lg:absolute lg:bottom-28 lg:right-10 lg:mt-0 lg:flex-col lg:gap-6 lg:pb-0 min-[87.5rem]:flex-row min-[87.5rem]:gap-9">
          {hero.stats.map(({ value, label }) => (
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
function Statement({ about: { parts: statement, skills } }: { about: Content["about"] }) {
  const half = Math.ceil(skills.length / 2);
  type Part = { word: string; red?: boolean } | { image: string; portrait?: boolean };
  // One entry per word or picture, so each can light up in turn.
  const parts = statement.flatMap((part): Part[] =>
    part.image ? [{ image: part.image, portrait: part.portrait }] : part.text.split(" ").map((word) => ({ word, red: part.red })),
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

function Projects({ projects }: { projects: Content["projects"] }) {
  const panel =
    "group relative flex h-[min(80svh,540px)] flex-col overflow-clip rounded-[28px] shadow-[0_-20px_60px_rgb(0_0_0/var(--shade))] lg:h-[min(80svh,740px)] lg:rounded-[40px]";
  return (
    <section id="projects" className="shell py-24 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <BigHeading>
          {projects.heading} <span className="text-red">{projects.headingRed}</span>
        </BigHeading>
        {projects.linkLabel && projects.linkHref && (
          <a
            href={projects.linkHref}
            className="mb-2 underline decoration-red decoration-2 underline-offset-8 transition hover:text-red"
          >
            {projects.linkLabel}
          </a>
        )}
      </div>

      {/* Each panel sticks, so the next one slides over it */}
      <ul className="mt-14 grid gap-6 lg:mt-20">
        {projects.items.map((project, i) => (
          <li key={i} className="sticky" style={{ top: 88 + Math.min(i, 6) * 14 }}>
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${panel} text-black`}
              style={{ background: project.color }}
            >
              <PanelText title={project.title} text={project.category} action="Visit site" />
              {project.desktop ? (
                <LivePreview desktop={project.desktop} phone={project.phone} />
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
      {phone && (
        <span className="absolute -bottom-10 right-4 z-20 w-[26%] max-w-[190px] overflow-clip rounded-[22px] border-[5px] border-[#171717] bg-white shadow-[0_30px_60px_rgb(0_0_0/0.4)] transition duration-700 ease-out group-hover:-translate-y-8 lg:-left-16 lg:right-auto lg:rounded-[30px] lg:border-[7px]">
          <Image src={phone} alt="" width={780} height={1690} sizes="200px" className="w-full" />
        </span>
      )}
    </span>
  );
}

/** Jobs, each in the colours of the company's logo. */
function Experience({ experience }: { experience: Content["experience"] }) {
  return (
    <section id="experience" className="shell py-24 lg:py-32">
      <BigHeading>
        {experience.heading} <span className="text-red">{experience.headingRed}</span>
      </BigHeading>
      <div className="mt-14 grid gap-5 lg:mt-20">
        {experience.items.map((job, i) => (
          <Job key={i} job={job} />
        ))}
      </div>
    </section>
  );
}

function Job({ job }: { job: Content["experience"]["items"][number] }) {
  const { years, yearsLabel, role, company, logo, place, period, text, background, disc, discEnd } = job;
  return (
      <div
        className="job reveal relative isolate overflow-clip rounded-[28px] p-7 text-white lg:min-h-[640px] lg:rounded-[40px] lg:p-12"
        style={{ background }}
      >
        {/* A giant version of the logo's disc rises behind the years */}
        <div
          aria-hidden
          className="job-disc absolute -bottom-[150px] -right-[110px] -z-10 size-[440px] rounded-full lg:-bottom-[150px] lg:-right-[90px] lg:size-[700px]"
          style={{ background: `linear-gradient(${disc}, ${discEnd})` }}
        />

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
          <div className="flex items-center gap-5">
            {logo && (
              <span className="grid size-20 shrink-0 place-items-center overflow-clip rounded-full bg-white lg:size-28">
                <Image src={logo} alt={`${company} logo`} width={137} height={136} className="size-[84%] object-contain" />
              </span>
            )}
            <p className="text-lg leading-snug text-white/80">
              <span className="block text-2xl font-semibold tracking-tight text-white lg:text-3xl">{company}</span>
              {place}
            </p>
          </div>
          {period && (
            <p className="flex items-center gap-3 text-lg lg:self-start lg:pt-3">
              <span aria-hidden className="size-2.5 rounded-full bg-white" />
              {period}
            </p>
          )}
        </div>

        <h3 className="mt-14 font-display text-[clamp(72px,12.5vw,190px)] font-black uppercase leading-[0.85] lg:mt-20 lg:max-w-[5em]">
          {role}
        </h3>
        <p className="mt-7 max-w-[500px] text-lg leading-relaxed text-white/80">{text}</p>

        {years && (
          <p className="mt-16 flex flex-col items-end text-right lg:absolute lg:bottom-12 lg:right-16 lg:mt-0">
            <span className="font-display text-[190px] font-black leading-[0.78] lg:text-[clamp(300px,27vw,390px)]">{years}</span>
            <span className="mt-5 text-xl font-medium tracking-tight lg:mt-8 lg:text-2xl">{yearsLabel}</span>
          </p>
        )}
      </div>
  );
}

function Services({ services, chat, start }: { services: Content["services"]; chat: Content["chat"]; start: string }) {
  // Each service shows a small picture of the thing itself.
  const visual = (icon: string, image: string) => {
    if (icon === "browser") return <BrowserVisual image={image || "/images/fisio-desktop.webp"} />;
    if (icon === "cart") return <StoreVisual image={image || "/images/skinnuit-phone.webp"} />;
    return icon === "chat" ? <ChatVisual questions={chat.suggestions} /> : <CareVisual />;
  };
  return (
    <section id="services" className="shell py-24 lg:py-32">
      <BigHeading>
        {services.heading} <span className="text-red">{services.headingRed}</span>
      </BigHeading>
      <ul className="mt-14 grid grid-cols-1 gap-5 lg:mt-20 lg:grid-cols-12">
        {services.items.map(({ icon, title, text, image }, i) => {
          const wide = i % 4 === 0 || i % 4 === 3;
          return (
            <li key={i} className={`reveal ${wide ? "lg:col-span-7" : "lg:col-span-5"}`}>
              <a
                href={start}
                className={`fill-card group flex h-full flex-col rounded-[28px] lg:rounded-[40px] ${i === 0 ? "bg-red text-onred" : "bg-surface"}`}
              >
                <span className="flex items-start justify-between gap-5 p-7 pb-0 lg:p-10 lg:pb-8">
                  <span className="transition-colors duration-300 group-hover:text-white">
                    <h3 className="font-display text-[clamp(44px,4.6vw,76px)] font-black uppercase leading-[0.9]">{title}</h3>
                    <p className={`mt-4 max-w-[460px] text-lg leading-relaxed transition-colors duration-300 group-hover:text-white ${i === 0 ? "" : "text-soft"}`}>
                      {text}
                    </p>
                  </span>
                  <span className={`hidden size-12 shrink-0 place-items-center rounded-full transition duration-500 sm:grid group-hover:-rotate-45 group-hover:bg-white group-hover:text-black lg:size-14 ${i === 0 ? "bg-black text-white" : "bg-red text-onred"}`}>
                    <Icon name="arrow" />
                  </span>
                </span>
                <span aria-hidden className={`relative mt-8 block lg:mt-auto lg:h-[330px] ${icon === "chat" ? "h-[330px]" : "h-[270px]"}`}>
                  {visual(icon, image)}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function BrowserVisual({ image }: { image: string }) {
  return (
    <span className="absolute inset-x-7 bottom-0 top-2 overflow-clip rounded-t-2xl bg-white shadow-[0_20px_60px_rgb(0_0_0/0.3)] transition duration-700 ease-out group-hover:-translate-y-3 lg:inset-x-10">
      <span className="flex h-8 items-center gap-1.5 bg-[#171717] px-4">
        <span className="size-2.5 rounded-full bg-red" />
        <span className="size-2.5 rounded-full bg-neutral-500" />
        <span className="size-2.5 rounded-full bg-neutral-600" />
      </span>
      <Image src={image} alt="" width={1440} height={3230} sizes="(min-width: 1024px) 720px, 90vw" className="w-full" />
    </span>
  );
}

function StoreVisual({ image }: { image: string }) {
  return (
    <span className="absolute inset-0 overflow-clip">
      <span className="absolute left-1/2 top-2 w-[210px] -translate-x-1/2 overflow-clip rounded-[34px] border-[7px] border-[#171717] bg-white transition duration-700 ease-out group-hover:-translate-y-3 lg:w-[250px]">
        <Image src={image} alt="" width={780} height={1690} sizes="250px" className="w-full" />
      </span>
    </span>
  );
}

function ChatVisual({ questions: [first = "How long does a website take?", second = "Can you build an online store?"] }: { questions: string[] }) {
  return (
    <span className="absolute inset-x-7 bottom-7 flex flex-col gap-3 text-base leading-snug text-fg lg:inset-x-10 lg:bottom-10">
      <span className="max-w-[88%] self-end rounded-3xl rounded-br-md bg-red px-5 py-3.5 text-onred">{first}</span>
      <span className="max-w-[88%] self-start rounded-3xl rounded-bl-md bg-ink px-5 py-3.5">A standard business site usually takes 1-2 weeks.</span>
      <span className="max-w-[88%] self-end rounded-3xl rounded-br-md bg-red px-5 py-3.5 text-onred">{second}</span>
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
function Process({ process }: { process: Content["process"] }) {
  const stages = [
    { tab: "notes", view: <NotesStage notes={process.notes} /> },
    { tab: "wireframe", view: <WireframeStage /> },
    { tab: "index.html", view: <CodeStage /> },
    { tab: "skinnuit.com", view: <LiveStage support={process.support} /> },
  ];
  return (
    <section className="shell py-24 lg:py-32">
      <BigHeading>
        {process.heading} <span className="text-red">{process.headingRed}</span>
      </BigHeading>
      <div className="process mt-14 lg:mt-20">
        <ol className="process-pin grid gap-x-8 gap-y-16 md:grid-cols-2">
          {process.items.map(({ title, text }, i) => {
            const style = { "--i": i } as CSSProperties;
            return (
              <li key={i} className="reveal flex flex-col justify-between gap-7">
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

function NotesStage({ notes }: { notes: string[] }) {
  return (
    <div className="flex h-full flex-col justify-evenly bg-red px-[8cqw] py-[4cqw] font-script text-[13.5cqw] leading-[0.95] text-onred">
      {notes.map((note, i) => (
        <p key={i} className={i % 2 ? "pl-[12cqw]" : ""}>
          {note}
        </p>
      ))}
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
        <rect x={73} y={468} width={151} height={32} rx={4} fill="var(--color-red)" stroke="none" />
        <path d="M419 665h162" strokeWidth={14} stroke="#3c3c42" />
        {[146, 382, 618, 854].map((x) => (
          <rect key={x} x={x - 96} y={722} width={192} height={220} rx={10} />
        ))}
        <g className="fill-[#c8130e]" stroke="none">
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

function LiveStage({ support }: { support: string[] }) {
  return (
    <div className="h-full bg-white">
      <Image src="/images/skinnuit-desktop.webp" alt="" width={1440} height={3230} sizes="(min-width: 1024px) 820px, 90vw" className="w-full" />
      <ul className="empty:hidden absolute bottom-[4cqw] right-[4cqw] grid gap-[1.6cqw] rounded-[3cqw] bg-black px-[4cqw] py-[3.2cqw] text-[max(14px,2.5cqw)] font-medium leading-tight text-white shadow-[0_20px_50px_rgb(0_0_0/0.35)]">
        {support.map((job) => (
          <li key={job} className="flex items-center gap-[2cqw]">
            <Icon name="shield" className="size-[max(18px,3.6cqw)] text-red" />
            {job}
          </li>
        ))}
      </ul>
    </div>
  );
}

type WhyProps = Pick<Content, "why" | "hero" | "contact" | "services">;

function WhyMe({ why, ...about }: WhyProps) {
  const tile = "reveal rounded-[28px] p-8 lg:rounded-[40px] lg:p-12";
  return (
    <section id="why" className="shell py-24 lg:py-32">
      <BigHeading>
        {why.heading} <span className="text-red">{why.headingRed}</span>
      </BigHeading>

      <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-12">
        <CodeCard {...about} />

        <div className={`${tile} flex flex-col justify-between gap-12 bg-red text-onred lg:col-span-5`}>
          <p className="text-3xl font-medium leading-[1.15] tracking-tight lg:text-[40px]">{why.quote}</p>
          <div className="flex items-end justify-between gap-6">
            <p className="font-script text-8xl leading-[0.8]">{why.signature}</p>
            <a href="#contact" aria-label="Go to contact" className="grid size-16 place-items-center rounded-full bg-black text-white transition hover:scale-110">
              <Icon name="arrow" className="size-6" />
            </a>
          </div>
        </div>

        <ul className={`${tile} grid gap-x-10 gap-y-9 bg-surface sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4`}>
          {why.items.map(({ title, text }) => (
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
function CodeCard({ hero, contact, services }: Omit<WhyProps, "why">) {
  const key = "text-muted";
  const value = "text-code";
  return (
    <div className="reveal overflow-clip rounded-[28px] bg-surface lg:col-span-7 lg:rounded-[40px]">
      <div aria-hidden className="flex items-center gap-2 bg-fg/4 px-8 py-5 lg:px-12">
        <span className="size-3 rounded-full bg-red" />
        <span className="size-3 rounded-full bg-neutral-600" />
        <span className="size-3 rounded-full bg-neutral-700" />
        <span className="ml-3 font-mono text-sm text-muted">{(hero.lastName || hero.firstName).toLowerCase()}.ts</span>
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
          {services.items.map(({ title }) => (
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

function Reviews({ reviews }: { reviews: Content["reviews"] }) {
  if (!reviews.items.length) return null;
  return (
    <section id="reviews" className="py-24 lg:py-32">
      <div className="shell flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <BigHeading>
          {reviews.heading} <span className="text-red">{reviews.headingRed}</span>
        </BigHeading>
        {reviews.rating && (
        <p className="reveal flex items-end gap-4 pb-1">
          <span className="font-display text-7xl font-black leading-[0.8]">{reviews.rating}</span>
          <span className="leading-tight text-soft">
            out of 5,
            <br />
            rated by clients
          </span>
        </p>
        )}
      </div>
      <ReviewSlider reviews={reviews.items} />
    </section>
  );
}

function FaqAndForm({ faq, form, services, contact }: Pick<Content, "faq" | "form" | "services" | "contact">) {
  const both = form.on && faq.items.length > 0;
  if (!form.on && !faq.items.length) return null;
  return (
    <section className={`shell grid items-start gap-24 py-24 lg:gap-20 lg:py-32 ${both ? "lg:grid-cols-[1fr_1.1fr]" : ""}`}>
      {form.on && (
      <div id="start" className="scroll-mt-28 lg:order-2">
        <h2 className="reveal text-balance font-display text-[clamp(52px,6.4vw,96px)] font-black uppercase leading-[0.9]">
          {form.heading} <span className="text-red">{form.headingRed}</span>
        </h2>
        <div className="mt-10">
          <ProjectForm form={form} services={services.items.map(({ title }) => title)} contact={contact} />
        </div>
      </div>
      )}
      {faq.items.length > 0 && (
      <div id="faq" className="scroll-mt-28">
        <h2 className="reveal text-balance font-display text-[clamp(52px,6.4vw,96px)] font-black uppercase leading-[0.9]">
          {faq.heading} <span className="text-red">{faq.headingRed}</span>
        </h2>
        <div className="mt-8">
          {faq.items.map(({ question, answer }, i) => (
            <details key={i} name="faq" open={i === 0} className="group border-b border-line last:border-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-6 text-xl font-medium tracking-tight transition hover:text-red [&::-webkit-details-marker]:hidden">
                {question}
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface transition duration-300 group-open:rotate-45 group-open:bg-red group-open:text-onred">
                  <Icon name="plus" />
                </span>
              </summary>
              <p className="max-w-[520px] pb-7 text-lg leading-relaxed text-soft">{answer}</p>
            </details>
          ))}
        </div>
      </div>
      )}
    </section>
  );
}
