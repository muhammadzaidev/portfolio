import type { Metadata } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "./components/smooth-scroll";
import "./globals.css";

const instrument = localFont({
  src: "./fonts/instrument-sans.woff2",
  weight: "400 700",
  variable: "--font-instrument",
});

const bigShoulders = localFont({
  src: "./fonts/big-shoulders-display.woff2",
  weight: "100 900",
  variable: "--font-big-shoulders",
});

const signature = localFont({
  src: "./fonts/mrs-saint-delafield.woff2",
  weight: "400",
  variable: "--font-signature",
});

const title = "Muhammad Zaid | Web Developer in Lahore";
const description =
  "Portfolio of Muhammad Zaid, a web developer building high-performance websites with WordPress, custom PHP and Next.js.";

export const metadata: Metadata = {
  metadataBase: new URL("https://zaids.dev"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "ZAIDS DEV",
    type: "website",
  },
};

// Applies a saved theme before the first paint, so the page never flashes the wrong one.
const themeScript = `try{if(localStorage.getItem("theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${instrument.variable} ${bigShoulders.variable} ${signature.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
