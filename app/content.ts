// All the text, links and images on the site live here.
// Edit this file to update the site without touching the layout.

export const contact = {
  email: "Info@zaids.dev",
  phone: "+923188484084",
  linkedin: "https://pk.linkedin.com/in/muhammad-zaid-0667a6284",
  location: "Lahore, Pakistan",
  city: "Lahore",
  timeZone: "Asia/Karachi", // for the live clock
};

export const hero = {
  firstName: "Muhammad",
  lastName: "Zaid",
  role: "Web Developer & UI Architect",
  text: "I build high-performance websites with WordPress, custom PHP and Next.js. I help businesses grow by turning complex ideas into clean, user-friendly digital experiences.",
  tagline: "Turning ideas into powerful digital experiences.",
};

// The large sentence under the hero. "red" marks key words, "image" sets a small picture into the line.
export const statement: ({ text: string; red?: boolean } | { image: string; portrait?: boolean })[] = [
  { text: "I" },
  { image: "/images/zaid.png", portrait: true },
  { text: "build high-performance" },
  { text: "websites", red: true },
  { image: "/images/fisio-desktop.webp" },
  { text: "with WordPress, custom PHP and Next.js. I help businesses" },
  { text: "grow", red: true },
  { image: "/images/skinnuit-desktop.webp" },
  { text: "by turning complex ideas into clean, user-friendly" },
  { text: "digital experiences.", red: true },
];

export const stats = [
  { value: "4+", label: "Years experience" },
  { value: "250+", label: "Projects delivered" },
  { value: "120+", label: "Happy clients" },
];

type Project = {
  title: string;
  category: string;
  href: string;
  color: string; // background of the project's panel
} & (
  | { shots: { desktop: string; phone: string } } // full-page screenshots, shown as a scrolling preview
  | { shots?: undefined; image: string } // or a single mockup picture
);

export const projects: Project[] = [
  {
    title: "Fisio Fitio",
    category: "Physiotherapist website",
    href: "https://fisiofitio.com/",
    color: "#a6c7a0",
    shots: { desktop: "/images/fisio-desktop.webp", phone: "/images/fisio-phone.webp" },
  },
  {
    title: "Ranksolv",
    category: "Marketing agency website",
    href: "https://ranksolv.com/",
    color: "#ffdfcc",
    image: "/images/project-2.webp",
  },
  {
    title: "Skin Nuit",
    category: "Skincare online store",
    href: "https://skinnuit.com/",
    color: "#dde8ae",
    shots: { desktop: "/images/skinnuit-desktop.webp", phone: "/images/skinnuit-phone.webp" },
  },
];

export const experience = {
  years: "4",
  role: "Web Team Lead",
  company: "DEP LLC",
  logo: "/images/dep-llc.png",
  place: "US-based company",
  period: "Current role",
  text: "I lead the web team, building responsive web applications, improving core web vitals and speeding up UI workflows for enterprise clients.",
};

export const skills = [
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
];

export const processSteps = [
  { icon: "search", title: "Discover", text: "Understanding your goals and project requirements." },
  { icon: "bulb", title: "Plan", text: "Researching, then mapping the roadmap and site structure." },
  { icon: "code", title: "Develop", text: "Building a fast, secure and fully responsive website." },
  { icon: "send", title: "Support", text: "Updates, security checks and help after launch." },
] as const;

export const navLinks = [
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Services", href: "#services" },
  { label: "Why me", href: "#why" },
  { label: "Reviews", href: "#reviews" },
  { label: "FAQ", href: "#faq" },
];

export const services = [
  {
    icon: "browser",
    title: "Business websites",
    text: "Professional, high-performance websites tailored to your brand, with clean layouts that build trust and help you grow online.",
  },
  {
    icon: "cart",
    title: "E-commerce stores",
    text: "Secure, scalable online stores that make selling easy, from product management to payments and a smooth checkout.",
  },
  {
    icon: "chat",
    title: "AI chat bots",
    text: "Smart assistants that engage visitors 24/7, answer common questions and help turn leads into clients.",
  },
  {
    icon: "shield",
    title: "Website maintenance",
    text: "Regular updates, security checks and speed optimization, so you can focus on your business without the technical stress.",
  },
] as const;

export const reasons = [
  { title: "Modern CMS expert", text: "Specialist in high-end WordPress, Elementor and Wix sites." },
  { title: "Speed optimized", text: "Built for fast loading and a seamless user experience." },
  { title: "Secure & clean code", text: "Future-proof development using PHP and industry standards." },
  { title: "Reliable support", text: "Maintenance and technical help even after launch." },
];

export const budgets = ["$500", "$1200", "$2000"];

export const faqs = [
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
];

export const chat = {
  greeting: "Hi! I can tell you about Zaid’s services, projects and how he works. What would you like to know?",
  suggestions: ["How long does a website take?", "Can you build an online store?", "How do I get a price?"],
};

export const rating = "4.5";

export const reviews = [
  {
    name: "M. Khizar Hayat",
    text: "Excellent experience working Zaids Dev. He built my packaging website exactly according to my requirements and was very cooperative throughout the whole project. He patiently handled all my changes, suggestions, and revisions and always provided great support. I’m very happy with the final website and would definitely recommend him to anyone looking for a reliable and professional web developer.",
  },
  {
    name: "Madad Ali",
    text: "Zaid brother is an incredibly hardworking, creative, and humble person. I had the opportunity to work with him a few days ago, and it was truly a fantastic experience.",
  },
  {
    name: "Nouman Ali Amir",
    text: "Our experience with Zaid was truly exceptional and he is very skillfull and very well aware of his craft",
  },
  {
    name: "carolyn_adam",
    text: "Absolutely fantastic work! Muhammad Zaid delivered a stunning, responsive website that exceeded my expectations. Communication was clear, the design is modern, and the site is super easy to edit thanks to Elementor. The SEO and speed optimizations were a great bonus. Highly recommend—will definitely work together again!",
  },
  {
    name: "ethan3w",
    text: "Awesome experience! He fixed my Elementor contact form in less than an hour. Super quick, professional, and easy to communicate with. Highly recommend!",
  },
  {
    name: "sara_golria5",
    text: "Amazing service! Working with Muhammad Zaid was a pleasure. He created a perfect landing page for me, was very responsive, and incorporated all my feedback. Will definitely work with him again!",
  },
  {
    name: "leo_frank0",
    text: "Muhammad Zaid is a top-notch freelancer! My site looks modern, loads fast, and works perfectly on all devices. Highly satisfied!",
  },
];

export const quote = "Design is more than just visuals. It’s a language that tells stories.";
