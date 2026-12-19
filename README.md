# Muhammad Zaid: portfolio

The portfolio website of Muhammad Zaid, a web developer in Lahore, Pakistan. It is a one-page site with dark and light themes, an AI chatbot and a contact form that sends email.

Built with Next.js 16, React 19, Tailwind CSS 4 and TypeScript.

## Run it locally

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

The site works without any keys, but the chatbot and the contact form need a file named `.env.local` in the project root:

```bash
# Chatbot: https://console.groq.com/keys
GROQ_API_KEY=your_groq_key

# Contact form: https://resend.com/api-keys
RESEND_API_KEY=your_resend_key
CONTACT_TO=you@example.com
CONTACT_FROM=Your Name <form@your-verified-domain.com>
```

Git ignores this file. Never commit it, and never add `NEXT_PUBLIC_` to these names, because that would send the keys to the browser.

Until you verify a domain in Resend, it only delivers to your own account's address, and `CONTACT_FROM` must use `onboarding@resend.dev`.

## Change the content

| To change | Edit |
| --- | --- |
| Text, links, projects, reviews, FAQ, chatbot greeting | `app/content.ts` |
| Theme colours and animations | `app/globals.css` |
| Page sections and their order | `app/page.tsx` |
| Chatbot behaviour | `app/api/chat/route.ts` |
| Contact form email | `app/api/contact/route.ts` |
| Images | `public/images/` |

The chatbot reads its facts from `app/content.ts`, so it stays in step with the site.

## Deploy

The chatbot and form run on the server, so the site needs hosting that runs Next.js, such as Vercel. Add the four variables above to the hosting settings, then deploy.

To test a production build locally:

```bash
npm run build
npm start
```
