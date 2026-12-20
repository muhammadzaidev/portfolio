# Muhammad Zaid: portfolio

The portfolio website of Muhammad Zaid, a web developer in Lahore, Pakistan. It is a one-page site with a blog, dark and light themes, an AI chatbot and a contact form that sends email. Everything on it can be changed from a private admin panel.

Built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

The site works without any keys, but the admin panel, the chatbot and the contact form need a file named `.env.local` in the project root:

```bash
# Admin panel: choose your own, at least 12 characters
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=your_password

# PageSpeed results in the admin panel: a Google Cloud API key with the PageSpeed Insights API enabled
PAGESPEED_API_KEY=your_google_api_key

# Chatbot: https://console.groq.com/keys
GROQ_API_KEY=your_groq_key

# Contact form: https://resend.com/api-keys
RESEND_API_KEY=your_resend_key
CONTACT_TO=you@example.com
CONTACT_FROM=Your Name <form@your-verified-domain.com>
```

Git ignores this file. Never commit it, and never add `NEXT_PUBLIC_` to these names, because that would send the keys to the browser.

Until you verify a domain in Resend, it only delivers to your own account's address, and `CONTACT_FROM` must use `onboarding@resend.dev`.

## Admin panel

Open http://localhost:3000/admin and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Changing either one signs everyone out.

| Page | What it does |
| --- | --- |
| Overview | Search traffic, PageSpeed scores, messages, posts and a site health checklist |
| Search Console | Clicks, impressions, top searches and pages, sitemaps, and whether Google has indexed a page |
| PageSpeed | Tests any page on phones and computers, with Google’s suggestions and past results |
| Messages | Read what people sent through the contact form |
| Blog posts | Write, preview, publish and delete posts, with an SEO score, Google and social previews, focus keyword, meta description, tags, canonical address and a switch to hide a post from search engines |
| Pictures | Upload pictures. They are made smaller automatically |
| Home page | Change every section: projects, reviews, services, questions, form fields and the rest |
| Page layout | Hide sections and change their order |
| Colours | Main colour, backgrounds, light or dark start |
| Maintenance | Show visitors a notice while you keep seeing the site |
| SEO settings | The live web address, Google and Bing verification codes, and whether search engines may list the site |

Saved changes are on the site straight away. "Back to the original" returns a section to the text in `app/content.ts`.

### Connect Search Console

The panel reads Search Console through a Google service account. Open **Search Console** in the panel and follow the four steps there: enable the Search Console API in Google Cloud, create a service account and download its JSON key, add the account’s email to your property as a **Full** user, then paste the property and the key into the panel. The key is kept in the database and is never shown again or sent to visitors.

### Where it is stored

Everything, pictures included, is kept in a Postgres database. On your computer the site makes its own in `.data/`, so there is nothing to set up. On a server it uses the one in `DATABASE_URL`. The two are separate: what you save on your computer does not appear on the live site.

Git ignores `.data/`. Deleting the folder deletes everything saved on your computer.

## Change the code

| To change | Edit |
| --- | --- |
| The original text, used until you save something in the admin panel | `app/content.ts` |
| What can be edited in the admin panel | `app/lib/schema.ts` |
| Design and animations | `app/globals.css` |
| How each section looks | `app/page.tsx` |
| Chatbot behaviour | `app/api/chat/route.ts` |
| Contact form email | `app/api/contact/route.ts` |
| Images | `public/images/` |

The chatbot reads its facts from the saved content, so it stays in step with the site.

## Deploy

The site needs hosting that runs Next.js, such as Vercel:

1. In the Vercel project, open **Storage**, create a **Neon** Postgres database and connect it to the project. This adds `DATABASE_URL`.
2. Under **Settings → Environment Variables**, add `ADMIN_EMAIL`, `ADMIN_PASSWORD` and the four variables for the chatbot and the form.
3. Deploy, then open `/admin` on the live site.

To test a production build locally:

```bash
npm run build
npm start
```

The admin panel needs `DATABASE_URL` in a production build, because the built-in database is only for development.
