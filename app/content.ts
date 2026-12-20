// The site's starting text. Anything saved in /admin is used instead of it,
// and "Back to the original" there returns to what is written here.

export const defaults = {
  site: {
    logo: "ZAID",
    preloader: true,
    button: "Start a project",
    nav: [
      { label: "Projects", href: "#projects" },
      { label: "Experience", href: "#experience" },
      { label: "Services", href: "#services" },
      { label: "Why me", href: "#why" },
      { label: "Reviews", href: "#reviews" },
      { label: "FAQ", href: "#faq" },
    ],
    title: "Muhammad Zaid | Web Developer in Lahore",
    description:
      "Portfolio of Muhammad Zaid, a web developer building high-performance websites with WordPress, custom PHP and Next.js.",
    favicon: "/images/icon.png",
    shareImage: "",
  },
  seo: {
    siteUrl: "https://zaids.dev",
    index: true,
    author: "Muhammad Zaid",
    googleVerification: "",
    bingVerification: "",
    twitter: "",
  },
  appearance: { accent: "#f0241f", light: "#f1f1f2", dark: "#080808", mode: "light" },
  maintenance: {
    on: false,
    title: "Back soon",
    message: "I’m making some improvements to the site. Please check again in a little while.",
  },
  layout: {
    sections: [
      { id: "about", visible: true },
      { id: "projects", visible: true },
      { id: "experience", visible: true },
      { id: "services", visible: true },
      { id: "process", visible: true },
      { id: "why", visible: true },
      { id: "reviews", visible: true },
      { id: "blog", visible: true },
      { id: "faq", visible: true },
    ],
  },
  hero: {
    greeting: "Hello, I’m",
    firstName: "Muhammad",
    lastName: "Zaid",
    role: "Web Developer & UI Architect",
    tagline: "Turning ideas into powerful digital experiences.",
    photo: "/images/zaid.png",
    word: "PORTFOLIO",
    primaryButton: "Start a project",
    secondaryButton: "See my work",
    stats: [
      { value: "4+", label: "Years experience" },
      { value: "250+", label: "Projects delivered" },
      { value: "120+", label: "Happy clients" },
    ],
  },
  about: {
    parts: [
      { text: "I", red: false, image: "", portrait: false },
      { text: "", red: false, image: "/images/zaid.png", portrait: true },
      { text: "build high-performance", red: false, image: "", portrait: false },
      { text: "websites", red: true, image: "", portrait: false },
      { text: "", red: false, image: "/images/fisio-desktop.webp", portrait: false },
      { text: "with WordPress, custom PHP and Next.js. I help businesses", red: false, image: "", portrait: false },
      { text: "grow", red: true, image: "", portrait: false },
      { text: "", red: false, image: "/images/skinnuit-desktop.webp", portrait: false },
      { text: "by turning complex ideas into clean, user-friendly", red: false, image: "", portrait: false },
      { text: "digital experiences.", red: true, image: "", portrait: false },
    ],
    skills: [
      "WordPress",
      "Elementor",
      "PHP",
      "JavaScript",
      "Next.js",
      "Tailwind CSS",
      "HTML / CSS",
      "Vue.js",
      "Python",
      "Wix",
      "Squarespace",
      "GoHighLevel",
    ],
  },
  projects: {
    heading: "Selected",
    headingRed: "work",
    items: [
      {
        title: "Fisio Fitio",
        category: "Physiotherapist website",
        href: "https://fisiofitio.com/",
        color: "#a6c7a0",
        desktop: "/images/fisio-desktop.webp",
        phone: "/images/fisio-phone.webp",
        image: "",
      },
      {
        title: "Ranksolv",
        category: "Marketing agency website",
        href: "https://ranksolv.com/",
        color: "#ffdfcc",
        desktop: "",
        phone: "",
        image: "/images/project-2.webp",
      },
      {
        title: "Skin Nuit",
        category: "Skincare online store",
        href: "https://skinnuit.com/",
        color: "#dde8ae",
        desktop: "/images/skinnuit-desktop.webp",
        phone: "/images/skinnuit-phone.webp",
        image: "",
      },
    ],
    linkLabel: "View all projects",
    linkHref: "https://zaids.dev/portfolio/",
  },
  experience: {
    heading: "Work",
    headingRed: "experience",
    items: [
      {
        role: "Web Team Lead",
        company: "DEP LLC",
        logo: "/images/dep-llc.png",
        place: "US-based company",
        period: "Current role",
        years: "4",
        yearsLabel: "years and counting",
        text: "I lead the web team, building responsive web applications, improving core web vitals and speeding up UI workflows for enterprise clients.",
        background: "#1d1030",
        disc: "#b8327f",
        discEnd: "#203058",
      },
    ],
  },
  services: {
    heading: "What I can",
    headingRed: "do for you",
    items: [
      {
        title: "Business websites",
        text: "Professional, high-performance websites tailored to your brand, with clean layouts that build trust and help you grow online.",
        icon: "browser",
        image: "/images/fisio-desktop.webp",
      },
      {
        title: "E-commerce stores",
        text: "Secure, scalable online stores that make selling easy, from product management to payments and a smooth checkout.",
        icon: "cart",
        image: "/images/skinnuit-phone.webp",
      },
      {
        title: "AI chat bots",
        text: "Smart assistants that engage visitors 24/7, answer common questions and help turn leads into clients.",
        icon: "chat",
        image: "",
      },
      {
        title: "Website maintenance",
        text: "Regular updates, security checks and speed optimization, so you can focus on your business without the technical stress.",
        icon: "shield",
        image: "",
      },
    ],
  },
  process: {
    heading: "From idea",
    headingRed: "to launch",
    items: [
      { title: "Discover", text: "Understanding your goals and project requirements." },
      { title: "Plan", text: "Researching, then mapping the roadmap and site structure." },
      { title: "Develop", text: "Building a fast, secure and fully responsive website." },
      { title: "Support", text: "Updates, security checks and help after launch." },
    ],
    notes: ["Who is it for?", "What must it do?", "When do we launch?"],
    support: ["Updates", "Security checks", "Help after launch"],
  },
  why: {
    heading: "Built to look good.",
    headingRed: "Made to grow your business.",
    quote: "Design is more than just visuals. It’s a language that tells stories.",
    signature: "Zaid",
    items: [
      { title: "Modern CMS expert", text: "Specialist in high-end WordPress, Elementor and Wix sites." },
      { title: "Speed optimized", text: "Built for fast loading and a seamless user experience." },
      { title: "Secure & clean code", text: "Future-proof development using PHP and industry standards." },
      { title: "Reliable support", text: "Maintenance and technical help even after launch." },
    ],
  },
  reviews: {
    heading: "Clients",
    headingRed: "say it best",
    rating: "4.5",
    items: [
      {
        name: "M. Khizar Hayat",
        text: "Excellent experience working Zaids Dev. He built my packaging website exactly according to my requirements and was very cooperative throughout the whole project. He patiently handled all my changes, suggestions, and revisions and always provided great support. I’m very happy with the final website and would definitely recommend him to anyone looking for a reliable and professional web developer.",
        stars: "5",
      },
      {
        name: "Madad Ali",
        text: "Zaid brother is an incredibly hardworking, creative, and humble person. I had the opportunity to work with him a few days ago, and it was truly a fantastic experience.",
        stars: "5",
      },
      {
        name: "Nouman Ali Amir",
        text: "Our experience with Zaid was truly exceptional and he is very skillfull and very well aware of his craft",
        stars: "5",
      },
      {
        name: "carolyn_adam",
        text: "Absolutely fantastic work! Muhammad Zaid delivered a stunning, responsive website that exceeded my expectations. Communication was clear, the design is modern, and the site is super easy to edit thanks to Elementor. The SEO and speed optimizations were a great bonus. Highly recommend—will definitely work together again!",
        stars: "5",
      },
      {
        name: "ethan3w",
        text: "Awesome experience! He fixed my Elementor contact form in less than an hour. Super quick, professional, and easy to communicate with. Highly recommend!",
        stars: "5",
      },
      {
        name: "sara_golria5",
        text: "Amazing service! Working with Muhammad Zaid was a pleasure. He created a perfect landing page for me, was very responsive, and incorporated all my feedback. Will definitely work with him again!",
        stars: "5",
      },
      {
        name: "leo_frank0",
        text: "Muhammad Zaid is a top-notch freelancer! My site looks modern, loads fast, and works perfectly on all devices. Highly satisfied!",
        stars: "5",
      },
    ],
  },
  blog: {
    heading: "From",
    headingRed: "the blog",
    intro: "Notes on building websites that look good, load fast and bring in work.",
  },
  faq: {
    heading: "Questions,",
    headingRed: "answered",
    items: [
      {
        question: "What platforms do you work with?",
        answer:
          "I specialize in WordPress, Elementor, and PHP, but I also build high-quality websites using Wix and Squarespace depending on your business needs.",
      },
      {
        question: "Will my website be mobile-friendly?",
        answer:
          "Yes, every website I build is fully responsive, meaning it will look and work perfectly on smartphones, tablets, and desktop computers.",
      },
      {
        question: "How long does it take to build a website?",
        answer:
          "The timeline depends on the project's complexity. A standard business site usually takes 1-2 weeks, while a custom e-commerce store might take a bit longer to ensure perfection.",
      },
      {
        question: "Can you revamp an existing website?",
        answer:
          "Yes, I can modernize your current site by improving its design, speed, and overall performance while keeping your existing content safe.",
      },
      {
        question: "Do you provide post-launch support?",
        answer:
          "Absolutely. I offer ongoing maintenance and technical support to ensure your website remains secure, updated, and fast after it goes live.",
      },
    ],
  },
  form: {
    on: true,
    heading: "Tell me",
    headingRed: "your idea",
    fields: [
      { label: "Your name", type: "text", required: true, half: true, useServices: false, options: [] as string[] },
      { label: "Your email", type: "email", required: true, half: true, useServices: false, options: [] },
      { label: "What do you need?", type: "choice", required: false, half: false, useServices: true, options: [] },
      { label: "Budget", type: "choice", required: false, half: false, useServices: false, options: ["$500", "$1200", "$2000"] },
      { label: "About your project", type: "area", required: true, half: false, useServices: false, options: [] },
    ],
    button: "Send message",
    whatsapp: true,
    thanks: "Thank you! Your message is on its way to Zaid. He will reply to your email.",
  },
  contact: {
    heading: "Let’s work together",
    email: "Info@zaids.dev",
    phone: "+923188484084",
    location: "Lahore, Pakistan",
    clock: true,
    city: "Lahore",
    timeZone: "Asia/Karachi",
    links: [{ label: "LinkedIn", href: "https://pk.linkedin.com/in/muhammad-zaid-0667a6284" }],
    copyright: "© 2026 Zaids Dev",
  },
  chat: {
    on: true,
    title: "Ask me anything",
    greeting: "Hi! I can tell you about Zaid’s services, projects and how he works. What would you like to know?",
    suggestions: ["How long does a website take?", "Can you build an online store?", "How do I get a price?"],
    knowledge: "",
  },
};

export type Content = typeof defaults;
export type SectionKey = keyof Content;

/** Names for the home page sections in the layout editor. */
export const sectionNames: Record<string, string> = {
  about: "About and skills",
  projects: "Projects",
  experience: "Experience",
  services: "Services",
  process: "Process",
  why: "Why me",
  reviews: "Reviews",
  blog: "Latest blog posts",
  faq: "Questions and contact form",
};
