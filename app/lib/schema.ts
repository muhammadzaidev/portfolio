import { defaults, type Content, type SectionKey } from "../content";

/**
 * Describes what can be edited in /admin. The editor draws its inputs from
 * this, and the server checks everything it saves against it.
 */
export type Field = {
  key: string;
  label: string;
  help?: string;
  required?: boolean;
  max?: number; // characters, or items in a list
  min?: number; // items in a list
} & (
  | { type: "text" | "area" | "email" | "url" | "image" | "toggle" | "timezone" }
  | { type: "color"; presets?: string[] }
  | { type: "select"; options: { value: string; label: string }[] }
  | { type: "strings"; item: string } // a list of short texts
  | { type: "list"; item: string; title: string; fields: Field[] } // a list of cards
  | { type: "sections" } // order and visibility of the home page
);

export type Section = { key: SectionKey; group: string; label: string; about: string; fields: Field[] };

const heading: Field[] = [
  { key: "heading", label: "Heading", type: "text", required: true, max: 80 },
  { key: "headingRed", label: "Heading, coloured part", type: "text", max: 80 },
];
const options = (...values: string[]) => values.map((value) => ({ value, label: value }));

export const sections: Section[] = [
  {
    key: "hero",
    group: "Home page",
    label: "Hero",
    about: "The first screen visitors see.",
    fields: [
      { key: "greeting", label: "Greeting", type: "text", max: 40 },
      { key: "firstName", label: "First name", type: "text", required: true, max: 30 },
      { key: "lastName", label: "Last name", type: "text", max: 30 },
      { key: "role", label: "Job title", type: "text", required: true, max: 80 },
      { key: "tagline", label: "Tagline", type: "text", max: 160 },
      { key: "photo", label: "Photo", type: "image", required: true, help: "Works best as a PNG with a transparent background." },
      { key: "word", label: "Giant word behind the photo", type: "text", max: 14 },
      { key: "primaryButton", label: "Main button", type: "text", required: true, max: 30 },
      { key: "secondaryButton", label: "Second link", type: "text", max: 30 },
      {
        key: "stats",
        label: "Numbers",
        type: "list",
        item: "number",
        title: "value",
        max: 3,
        fields: [
          { key: "value", label: "Number", type: "text", required: true, max: 6 },
          { key: "label", label: "Label", type: "text", required: true, max: 30 },
        ],
      },
    ],
  },
  {
    key: "about",
    group: "Home page",
    label: "About and skills",
    about: "The large sentence that lights up, and the moving rows of skills.",
    fields: [
      {
        key: "parts",
        label: "Sentence",
        help: "Each part is either some words or a small picture set into the line.",
        type: "list",
        item: "part",
        title: "text",
        min: 1,
        max: 20,
        fields: [
          { key: "text", label: "Words", type: "text", max: 200 },
          { key: "red", label: "Show the words in your main colour", type: "toggle" },
          { key: "image", label: "Or a picture", type: "image" },
          { key: "portrait", label: "The picture is a portrait", type: "toggle" },
        ],
      },
      { key: "skills", label: "Skills", type: "strings", item: "skill", min: 2, max: 40 },
    ],
  },
  {
    key: "projects",
    group: "Home page",
    label: "Projects",
    about: "Your selected work. The first one is shown on top.",
    fields: [
      ...heading,
      {
        key: "items",
        label: "Projects",
        type: "list",
        item: "project",
        title: "title",
        max: 20,
        fields: [
          { key: "title", label: "Name", type: "text", required: true, max: 40 },
          { key: "category", label: "What it is", type: "text", max: 80 },
          { key: "href", label: "Website link", type: "url", required: true },
          { key: "color", label: "Panel colour", type: "color", required: true },
          { key: "desktop", label: "Desktop screenshot", type: "image", help: "A full-page screenshot. It scrolls by itself inside a browser window." },
          { key: "phone", label: "Phone screenshot", type: "image", help: "Optional. Shown beside the desktop screenshot." },
          { key: "image", label: "Or one finished picture", type: "image", help: "Used when there is no desktop screenshot. A mockup on white works best." },
        ],
      },
      { key: "linkLabel", label: "Link beside the heading", type: "text", max: 40 },
      { key: "linkHref", label: "Where that link goes", type: "url" },
    ],
  },
  {
    key: "experience",
    group: "Home page",
    label: "Experience",
    about: "Your jobs, each in the colours of the company.",
    fields: [
      ...heading,
      {
        key: "items",
        label: "Jobs",
        type: "list",
        item: "job",
        title: "company",
        max: 10,
        fields: [
          { key: "role", label: "Job title", type: "text", required: true, max: 60 },
          { key: "company", label: "Company", type: "text", required: true, max: 60 },
          { key: "logo", label: "Logo", type: "image" },
          { key: "place", label: "About the company", type: "text", max: 80 },
          { key: "period", label: "When", type: "text", max: 40, help: "For example “Current role” or “2021 to 2023”." },
          { key: "years", label: "Big number", type: "text", max: 3 },
          { key: "yearsLabel", label: "Text under the number", type: "text", max: 40 },
          { key: "text", label: "Description", type: "area", max: 500 },
          { key: "background", label: "Panel colour", type: "color", required: true, help: "Keep it dark: the text on it is white." },
          { key: "disc", label: "Circle, top colour", type: "color", required: true },
          { key: "discEnd", label: "Circle, bottom colour", type: "color", required: true },
        ],
      },
    ],
  },
  {
    key: "services",
    group: "Home page",
    label: "Services",
    about: "The cards that show what you offer. The chatbot and the form use these too.",
    fields: [
      ...heading,
      {
        key: "items",
        label: "Services",
        type: "list",
        item: "service",
        title: "title",
        max: 12,
        fields: [
          { key: "title", label: "Name", type: "text", required: true, max: 40 },
          { key: "text", label: "Description", type: "area", required: true, max: 300 },
          {
            key: "icon",
            label: "Picture on the card",
            type: "select",
            options: [
              { value: "browser", label: "Website in a browser" },
              { value: "cart", label: "Website on a phone" },
              { value: "chat", label: "Chat conversation" },
              { value: "shield", label: "Maintenance switches" },
            ],
          },
          { key: "image", label: "Screenshot", type: "image", help: "For the browser and phone pictures." },
        ],
      },
    ],
  },
  {
    key: "process",
    group: "Home page",
    label: "Process",
    about: "How a website goes from notes to live. It always has four steps, one for each picture.",
    fields: [
      ...heading,
      {
        key: "items",
        label: "Steps",
        type: "list",
        item: "step",
        title: "title",
        min: 4,
        max: 4,
        fields: [
          { key: "title", label: "Name", type: "text", required: true, max: 14 },
          { key: "text", label: "Description", type: "text", required: true, max: 120 },
        ],
      },
      { key: "notes", label: "Handwritten questions", type: "strings", item: "question", min: 1, max: 4 },
      { key: "support", label: "Checklist on the finished site", type: "strings", item: "item", max: 4 },
    ],
  },
  {
    key: "why",
    group: "Home page",
    label: "Why me",
    about: "Your quote and the reasons to hire you.",
    fields: [
      ...heading,
      { key: "quote", label: "Quote", type: "area", required: true, max: 200 },
      { key: "signature", label: "Signature", type: "text", max: 20 },
      {
        key: "items",
        label: "Reasons",
        type: "list",
        item: "reason",
        title: "title",
        max: 8,
        fields: [
          { key: "title", label: "Title", type: "text", required: true, max: 60 },
          { key: "text", label: "Description", type: "text", required: true, max: 200 },
        ],
      },
    ],
  },
  {
    key: "reviews",
    group: "Home page",
    label: "Reviews",
    about: "What clients say about you.",
    fields: [
      ...heading,
      { key: "rating", label: "Average rating", type: "text", max: 4, help: "Leave empty to hide it." },
      {
        key: "items",
        label: "Reviews",
        type: "list",
        item: "review",
        title: "name",
        max: 60,
        fields: [
          { key: "name", label: "Client", type: "text", required: true, max: 60 },
          { key: "text", label: "Review", type: "area", required: true, max: 1500 },
          { key: "stars", label: "Stars", type: "select", options: options("5", "4", "3", "2", "1") },
        ],
      },
    ],
  },
  {
    key: "faq",
    group: "Home page",
    label: "Questions",
    about: "Frequently asked questions. The chatbot answers from these too.",
    fields: [
      ...heading,
      {
        key: "items",
        label: "Questions",
        type: "list",
        item: "question",
        title: "question",
        max: 30,
        fields: [
          { key: "question", label: "Question", type: "text", required: true, max: 160 },
          { key: "answer", label: "Answer", type: "area", required: true, max: 1000 },
        ],
      },
    ],
  },
  {
    key: "form",
    group: "Home page",
    label: "Contact form",
    about: "Choose exactly what visitors fill in. Messages arrive in your inbox here and by email.",
    fields: [
      { key: "on", label: "Show the form", type: "toggle" },
      ...heading,
      {
        key: "fields",
        label: "Fields",
        type: "list",
        item: "field",
        title: "label",
        min: 1,
        max: 20,
        fields: [
          { key: "label", label: "Label", type: "text", required: true, max: 80 },
          {
            key: "type",
            label: "Kind",
            type: "select",
            options: [
              { value: "text", label: "Short text" },
              { value: "email", label: "Email address" },
              { value: "tel", label: "Phone number" },
              { value: "area", label: "Long text" },
              { value: "choice", label: "Choose one" },
              { value: "multi", label: "Choose several" },
            ],
          },
          { key: "required", label: "Must be filled in", type: "toggle" },
          { key: "half", label: "Half width, beside the next field", type: "toggle" },
          { key: "useServices", label: "Offer my services as the choices", type: "toggle" },
          { key: "options", label: "Choices", type: "strings", item: "choice", max: 20, help: "Only for “Choose one” and “Choose several”." },
        ],
      },
      { key: "button", label: "Send button", type: "text", required: true, max: 30 },
      { key: "whatsapp", label: "Also offer WhatsApp", type: "toggle" },
      { key: "thanks", label: "Message after sending", type: "area", required: true, max: 300 },
    ],
  },
  {
    key: "contact",
    group: "Home page",
    label: "Contact details",
    about: "Used in the footer, on WhatsApp and by the chatbot.",
    fields: [
      { key: "heading", label: "Footer heading", type: "text", required: true, max: 60 },
      { key: "email", label: "Email", type: "email", required: true },
      { key: "phone", label: "Phone and WhatsApp", type: "text", required: true, max: 30, help: "With the country code, for example +92…" },
      { key: "location", label: "Location", type: "text", max: 60 },
      { key: "clock", label: "Show your local time", type: "toggle" },
      { key: "city", label: "City on the clock", type: "text", max: 40 },
      { key: "timeZone", label: "Time zone", type: "timezone", required: true, help: "For example Asia/Karachi." },
      {
        key: "links",
        label: "Social links",
        type: "list",
        item: "link",
        title: "label",
        max: 10,
        fields: [
          { key: "label", label: "Name", type: "text", required: true, max: 30 },
          { key: "href", label: "Link", type: "url", required: true },
        ],
      },
      { key: "copyright", label: "Copyright line", type: "text", max: 80 },
    ],
  },
  {
    key: "blog",
    group: "Home page",
    label: "Blog heading",
    about: "Headings for the blog. Write the posts themselves under Blog posts.",
    fields: [...heading, { key: "intro", label: "Intro on the blog page", type: "area", max: 300 }],
  },
  {
    key: "layout",
    group: "Settings",
    label: "Page layout",
    about: "Choose which sections the home page shows, and in what order.",
    fields: [{ key: "sections", label: "Sections", type: "sections" }],
  },
  {
    key: "appearance",
    group: "Settings",
    label: "Colours",
    about: "The main colour is used for buttons, headings, the water and the footer.",
    fields: [
      {
        key: "accent",
        label: "Main colour",
        type: "color",
        required: true,
        presets: ["#f0241f", "#f26a1b", "#e0a100", "#1f9d55", "#0f8b8d", "#2563eb", "#7c3aed", "#d6247a"],
      },
      { key: "light", label: "Background in light mode", type: "color", required: true, presets: ["#f1f1f2", "#ffffff", "#f3f1ec", "#eef2f7"] },
      { key: "dark", label: "Background in dark mode", type: "color", required: true, presets: ["#080808", "#0b0f19", "#14100e", "#10151a"] },
      {
        key: "mode",
        label: "New visitors start in",
        type: "select",
        options: [
          { value: "light", label: "Light mode" },
          { value: "dark", label: "Dark mode" },
        ],
      },
    ],
  },
  {
    key: "site",
    group: "Settings",
    label: "Menu and search engines",
    about: "The menu, the browser tab and how the site looks in Google.",
    fields: [
      { key: "logo", label: "Name in the menu", type: "text", required: true, max: 16, help: "Also shown large while the site loads." },
      { key: "preloader", label: "Show the loading screen", type: "toggle" },
      { key: "button", label: "Menu button", type: "text", required: true, max: 24 },
      {
        key: "nav",
        label: "Menu links",
        type: "list",
        item: "link",
        title: "label",
        max: 8,
        fields: [
          { key: "label", label: "Text", type: "text", required: true, max: 20 },
          { key: "href", label: "Link", type: "url", required: true, help: "For example #projects, /blog or a full address." },
        ],
      },
      { key: "title", label: "Title in search results", type: "text", required: true, max: 70 },
      { key: "description", label: "Description in search results", type: "area", required: true, max: 200 },
      { key: "favicon", label: "Browser tab icon", type: "image", required: true, help: "A square picture." },
      { key: "shareImage", label: "Picture when the site is shared", type: "image" },
    ],
  },
  {
    key: "seo",
    group: "Settings",
    label: "SEO settings",
    about: "Your web address, the codes that prove to Google and Bing that the site is yours, and whether search engines may list it.",
    fields: [
      { key: "siteUrl", label: "Web address of the live site", type: "url", required: true, max: 100, help: "For example https://zaids.dev. Used in Google, the sitemap and shared links." },
      { key: "index", label: "Let search engines list the site", type: "toggle", help: "Turn off only while the site is not ready. Google then drops it from its results." },
      { key: "author", label: "Author of blog posts", type: "text", required: true, max: 60 },
      {
        key: "googleVerification",
        label: "Google Search Console code",
        type: "text",
        max: 200,
        help: "In Search Console, add the site, choose “HTML tag” and paste the tag or just its code here.",
      },
      { key: "bingVerification", label: "Bing Webmaster Tools code", type: "text", max: 200, help: "Optional. The tag or the code from Bing." },
      { key: "twitter", label: "X (Twitter) username", type: "text", max: 30, help: "Optional, for example @zaidsdev. Shown when a post is shared on X." },
    ],
  },
  {
    key: "chat",
    group: "Settings",
    label: "Chatbot",
    about: "It already knows everything written on your site.",
    fields: [
      { key: "on", label: "Show the chatbot", type: "toggle" },
      { key: "title", label: "Title", type: "text", required: true, max: 40 },
      { key: "greeting", label: "First message", type: "area", required: true, max: 300 },
      { key: "suggestions", label: "Suggested questions", type: "strings", item: "question", max: 6 },
      { key: "knowledge", label: "Extra facts", type: "area", max: 4000, help: "Anything it should know that is not on the site. Visitors may be told this, so leave out anything private." },
    ],
  },
  {
    key: "maintenance",
    group: "Settings",
    label: "Maintenance mode",
    about: "Visitors see only this message. You still see the site while you are signed in.",
    fields: [
      { key: "on", label: "Maintenance mode is on", type: "toggle" },
      { key: "title", label: "Heading", type: "text", required: true, max: 60 },
      { key: "message", label: "Message", type: "area", max: 400 },
    ],
  },
];

export const findSection = (key: string) => sections.find((section) => section.key === key);

export const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;
export const isEmail = (value: string) => value.length <= 200 && EMAIL.test(value);
// No javascript: or data: links, and no //other-site.com
const SAFE_LINK = /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+|\/(?!\/)[^\s]*|#[^\s]*)$/i;
const SAFE_IMAGE = /^\/(images|media)\/[\w.-]+$/;
export const isImage = (value: string) => SAFE_IMAGE.test(value);

function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** An empty value for a field, used when a card is added. */
export function blank(field: Field): unknown {
  switch (field.type) {
    case "toggle":
      return false;
    case "strings":
    case "list":
    case "sections":
      return [];
    case "select":
      return field.options[0].value;
    case "color":
      return "#1d1030";
    default:
      return "";
  }
}

export const blankItem = (fields: Field[]) => Object.fromEntries(fields.map((field) => [field.key, blank(field)]));

/**
 * Keeps only what the schema allows. Anything wrong is listed in `errors`;
 * missing values fall back to `fallback`, so older saves survive new fields.
 */
export function clean(fields: Field[], input: unknown, fallback: Record<string, unknown>, errors: string[], where = "") {
  const source = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const result: Record<string, unknown> = {};
  for (const field of fields) {
    result[field.key] = cleanField(field, source[field.key], fallback[field.key], errors, where);
  }
  return result;
}

function cleanField(field: Field, value: unknown, fallback: unknown, errors: string[], where: string): unknown {
  const name = `${where}${field.label}`;
  const missing = value === undefined || value === null;

  switch (field.type) {
    case "toggle":
      return typeof value === "boolean" ? value : Boolean(fallback);

    case "select":
      return field.options.some((option) => option.value === value) ? value : (fallback ?? field.options[0].value);

    case "sections": {
      const known = defaults.layout.sections;
      const given = Array.isArray(value) ? (value as { id?: unknown; visible?: unknown }[]) : [];
      const kept = given
        .filter((item, i) => known.some(({ id }) => id === item?.id) && given.findIndex((other) => other?.id === item.id) === i)
        .map((item) => ({ id: item.id as string, visible: item.visible !== false }));
      return [...kept, ...known.filter(({ id }) => !kept.some((item) => item.id === id))];
    }

    case "strings": {
      const given = Array.isArray(value) ? value : Array.isArray(fallback) ? fallback : [];
      const list = given.filter((item): item is string => typeof item === "string").map((item) => item.trim().slice(0, 200)).filter(Boolean);
      checkCount(list.length);
      return list;
    }

    case "list": {
      const given = Array.isArray(value) ? value : Array.isArray(fallback) ? fallback : [];
      checkCount(given.length);
      const empty = blankItem(field.fields);
      return given
        .slice(0, field.max ?? 100)
        .map((item, i) => clean(field.fields, item, empty, errors, `${where}${capital(field.item)} ${i + 1}: `));
    }
  }

  let text = (missing ? String(fallback ?? "") : typeof value === "string" ? value : "").replaceAll("\r\n", "\n");
  text = field.type === "area" ? text.trimEnd() : text.trim().replace(/\s+/g, " ");
  if (!text) {
    if (field.required) errors.push(`${name} is empty.`);
    return "";
  }
  const limit = field.max ?? 500;
  if (text.length > limit) errors.push(`${name} is too long (${text.length} of ${limit} characters).`);
  if (field.type === "color" && !isHex(text)) errors.push(`${name} must be a colour such as #f0241f.`);
  if (field.type === "email" && !isEmail(text)) errors.push(`${name} is not a valid email address.`);
  if (field.type === "url" && !SAFE_LINK.test(text)) errors.push(`${name} must start with https://, / or #.`);
  if (field.type === "image" && !isImage(text)) errors.push(`${name} must be a picture from your library.`);
  if (field.type === "timezone" && !isTimeZone(text)) errors.push(`${name} is not a known time zone.`);
  return text;

  function checkCount(count: number) {
    if (field.min && count < field.min) errors.push(`${name} needs at least ${field.min}.`);
    if (field.max && count > field.max) errors.push(`${name} can have ${field.max} at most.`);
  }
}

const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

/** Rules that involve more than one field. */
export function checkTogether(key: SectionKey, value: unknown, errors: string[]) {
  if (key === "form") {
    const { fields } = value as Content["form"];
    const seen = new Set<string>();
    for (const { label, type, options, useServices } of fields) {
      if (seen.has(label.toLowerCase())) errors.push(`Two fields are called “${label}”. Give each its own label.`);
      seen.add(label.toLowerCase());
      if ((type === "choice" || type === "multi") && !useServices && options.length < 2)
        errors.push(`“${label}” needs at least two choices.`);
    }
  }
  if (key === "about") {
    const { parts } = value as Content["about"];
    parts.forEach(({ text, image }, i) => {
      if (!text && !image) errors.push(`Part ${i + 1} needs some words or a picture.`);
    });
  }
  if (key === "seo") {
    const seo = value as Content["seo"];
    if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?\/?$/i.test(seo.siteUrl)) errors.push("The web address must be just the site, like https://zaids.dev, with nothing after it.");
    seo.siteUrl = seo.siteUrl.replace(/\/$/, "");
    seo.googleVerification = verificationCode(seo.googleVerification);
    seo.bingVerification = verificationCode(seo.bingVerification);
    if (seo.twitter && !/^@?\w{1,15}$/.test(seo.twitter)) errors.push("The X username can have only letters, numbers and _.");
    if (seo.twitter && !seo.twitter.startsWith("@")) seo.twitter = `@${seo.twitter}`;
  }
  if (key === "projects") {
    for (const { title, desktop, image } of (value as Content["projects"]).items)
      if (!desktop && !image) errors.push(`“${title}” needs a desktop screenshot or a finished picture.`);
  }
}

/** Accepts a whole <meta> tag or just its code, and keeps the code. */
function verificationCode(text: string) {
  const code = /content\s*=\s*["']([^"']*)["']/i.exec(text)?.[1] ?? text;
  return code.replace(/[^\w.=-]/g, "");
}
