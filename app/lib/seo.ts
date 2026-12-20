/**
 * On-page SEO checks for a blog post. Pure functions, so the editor can run
 * them on every key press and the server can run them for lists.
 */

type PostSeo = {
  title: string;
  seo_title: string;
  seo_description: string;
  excerpt: string;
  slug: string;
  focus_keyword: string;
  body: string;
  cover: string;
  cover_alt: string;
  social_image: string;
  noindex: boolean;
};

export type Status = "good" | "warn" | "bad";
export type Check = { id: string; status: Status; text: string };

/** What Google shows: the post title, then the name after it from the site's title template. */
export const searchTitle = (post: Pick<PostSeo, "title" | "seo_title">, author: string) =>
  `${(post.seo_title || post.title).trim()}${author ? ` | ${author}` : ""}`;

export const searchDescription = (post: Pick<PostSeo, "seo_description" | "excerpt">) => (post.seo_description || post.excerpt).trim();

/** Plain words of a Markdown text, without code, links' addresses or markup. */
function plainText(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^[#>\-*+\d.\s|]+/gm, "")
    .replace(/[*_~|]/g, "");
}

const countWords = (text: string) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;

export function postStats(body: string) {
  const words = countWords(plainText(body));
  return {
    words,
    minutes: Math.max(1, Math.round(words / 220)),
    headings: (body.match(/^#{2,4}\s+\S/gm) ?? []).length,
    images: (body.match(/!\[[^\]]*\]\([^)]*\)/g) ?? []).length,
    links: (body.match(/(?<!!)\[[^\]]*\]\([^)]*\)/g) ?? []).length,
  };
}

const normal = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

const has = (text: string, keyword: string) => ` ${normal(text)} `.includes(` ${normal(keyword)} `);

function occurrences(text: string, keyword: string) {
  const words = normal(text).split(" ");
  const key = normal(keyword).split(" ");
  let count = 0;
  for (let i = 0; i + key.length <= words.length; i++) if (key.every((word, j) => words[i + j] === word)) count++;
  return count;
}

/** Runs every check. `site` is the live address, used to tell internal links from external ones. */
export function analysePost(post: PostSeo, author: string, site: string): { score: number; checks: Check[] } {
  const checks: Check[] = [];
  const add = (id: string, status: Status, text: string) => checks.push({ id, status, text });
  const keyword = post.focus_keyword.trim();
  const title = searchTitle(post, author);
  const description = searchDescription(post);
  const text = plainText(post.body);
  const words = countWords(text);
  const firstParagraph = post.body.split(/\n\s*\n/).map(plainText).find((part) => part.trim()) ?? "";
  const subheadings = (post.body.match(/^#{2,4}\s+.+$/gm) ?? []).join(" ");
  const links = [...post.body.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)].map((match) => match[1]);
  const host = site.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const internal = links.filter((href) => href.startsWith("/") || href.startsWith("#") || href.includes(host));
  const images = [...post.body.matchAll(/!\[([^\]]*)\]\([^)]*\)/g)];

  if (post.noindex) add("noindex", "bad", "Hidden from search engines under Advanced, so Google will not list this post.");

  if (!keyword) add("keyword", "warn", "Set a focus keyword: the words people would search to find this post.");
  else {
    add(
      "keyword-title",
      has(post.seo_title || post.title, keyword) ? "good" : "bad",
      has(post.seo_title || post.title, keyword) ? "The focus keyword is in the SEO title." : "Put the focus keyword in the SEO title.",
    );
    add(
      "keyword-description",
      has(description, keyword) ? "good" : "warn",
      has(description, keyword) ? "The focus keyword is in the meta description." : "Use the focus keyword in the meta description.",
    );
    const slugHas = has(post.slug.replaceAll("-", " "), keyword);
    add("keyword-slug", slugHas ? "good" : "warn", slugHas ? "The focus keyword is in the web address." : "Put the focus keyword in the web address.");
    add(
      "keyword-intro",
      has(firstParagraph, keyword) ? "good" : "warn",
      has(firstParagraph, keyword) ? "The focus keyword is in the first paragraph." : "Use the focus keyword in the first paragraph.",
    );
    add(
      "keyword-heading",
      has(subheadings, keyword) ? "good" : "warn",
      has(subheadings, keyword) ? "The focus keyword is in a subheading." : "Use the focus keyword in at least one subheading.",
    );
    if (words >= 100) {
      const density = (occurrences(text, keyword) * keyword.split(/\s+/).length * 100) / words;
      const shown = density.toFixed(1);
      add(
        "density",
        density < 0.5 ? "warn" : density > 3 ? "bad" : "good",
        density < 0.5
          ? `The focus keyword appears rarely (${shown}% of the words). Aim for 0.5 to 3%.`
          : density > 3
            ? `The focus keyword appears too often (${shown}%). Google may see this as stuffing.`
            : `Keyword density is ${shown}%, which is good.`,
      );
    }
  }

  const titleLength = title.length;
  add(
    "title-length",
    titleLength >= 30 && titleLength <= 60 ? "good" : titleLength <= 70 ? "warn" : "bad",
    titleLength < 30
      ? `The title in Google is short (${titleLength} characters). Aim for 30 to 60.`
      : titleLength > 60
        ? `The title in Google is ${titleLength} characters, so Google may cut it. Aim for 60 or fewer.`
        : `The title in Google is ${titleLength} characters, which is good.`,
  );

  const descriptionLength = description.length;
  add(
    "description-length",
    !descriptionLength ? "bad" : descriptionLength >= 120 && descriptionLength <= 160 ? "good" : "warn",
    !descriptionLength
      ? "Write a meta description. Without one, Google picks some text itself."
      : descriptionLength < 120
        ? `The meta description is short (${descriptionLength} characters). Aim for 120 to 160.`
        : descriptionLength > 160
          ? `The meta description is ${descriptionLength} characters, so Google may cut it. Aim for 160 or fewer.`
          : `The meta description is ${descriptionLength} characters, which is good.`,
  );

  add(
    "length",
    words >= 600 ? "good" : words >= 300 ? "warn" : "bad",
    words >= 600 ? `${words} words. Long enough to rank well.` : `${words} words. Posts of 600 words or more tend to rank better.`,
  );

  if (/^#\s/m.test(post.body)) add("h1", "bad", "Use ## for headings in the text. The title is already the main heading.");
  else if (words >= 300)
    add("headings", subheadings ? "good" : "warn", subheadings ? "The text is split with subheadings." : "Add subheadings (##) to split up the text.");

  const longParagraphs = post.body.split(/\n\s*\n/).filter((part) => countWords(plainText(part)) > 150).length;
  if (longParagraphs) add("paragraphs", "warn", `${longParagraphs} ${longParagraphs === 1 ? "paragraph is" : "paragraphs are"} over 150 words. Shorter ones are easier to read.`);

  if (words >= 150) {
    add("internal", internal.length ? "good" : "warn", internal.length ? "Links to other pages of your site." : "Link to another page of your site, such as a project or post.");
    add(
      "external",
      links.length > internal.length ? "good" : "warn",
      links.length > internal.length ? "Links to other websites." : "Link to a trusted outside source where it helps the reader.",
    );
  }

  const missingAlt = images.filter((image) => !image[1].trim() || image[1] === "Describe the picture").length;
  if (images.length)
    add(
      "image-alt",
      missingAlt ? "bad" : "good",
      missingAlt ? `${missingAlt} ${missingAlt === 1 ? "picture in the text has" : "pictures in the text have"} no description (alt text).` : "Every picture in the text has a description.",
    );

  if (!post.cover && !post.social_image) add("image", "warn", "Add a cover picture. Posts with one get more clicks when shared.");
  else if (post.cover && !post.cover_alt.trim()) add("cover-alt", "warn", "Describe the cover picture (alt text) for Google Images and screen readers.");
  else add("image", "good", "The post has a picture for search and sharing.");

  if (post.slug.length > 60) add("slug", "warn", "The web address is long. Shorter ones are easier to share.");

  const points = { good: 1, warn: 0.5, bad: 0 };
  const score = checks.length ? Math.round((checks.reduce((sum, check) => sum + points[check.status], 0) / checks.length) * 100) : 0;
  return { score: post.noindex ? Math.min(score, 40) : score, checks };
}

export const scoreLabel = (score: number) => (score >= 80 ? "Good" : score >= 50 ? "Needs work" : "Poor");
export const scoreStatus = (score: number): Status => (score >= 80 ? "good" : score >= 50 ? "warn" : "bad");
