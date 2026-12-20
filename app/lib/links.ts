import type { Content } from "../content";

/** "Start a project" goes to the form, or to the contact details when the form is off. */
export function startLink({ form, layout }: Content) {
  return form.on && isVisible(layout, "faq") ? "#start" : "#contact";
}

const isVisible = (layout: Content["layout"], id: string) => layout.sections.some((section) => section.id === id && section.visible);

/** Menu links, without the ones whose section is hidden, plus the blog once it has a post. */
export function menuLinks({ site, layout, faq }: Content, hasPosts: boolean) {
  const hidden = new Set(layout.sections.filter(({ visible }) => !visible).map(({ id }) => `#${id}`));
  if (!faq.items.length) hidden.add("#faq");
  if (!hasPosts) hidden.add("#blog").add("/blog");
  const links = site.nav.filter(({ href }) => !hidden.has(href));
  const mentionsBlog = site.nav.some(({ href }) => href === "#blog" || href === "/blog");
  return hasPosts && !mentionsBlog ? [...links, { label: "Blog", href: "/blog" }] : links;
}

/** On other pages, #section links have to lead back to the home page first. */
export const fromElsewhere = (href: string) => (href.startsWith("#") ? `/${href}` : href);
