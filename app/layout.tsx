import type { Metadata } from "next";
import localFont from "next/font/local";
import { getContent } from "./lib/data";
import { themeCss } from "./lib/theme";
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

export async function generateMetadata(): Promise<Metadata> {
  const { site, hero, seo } = await getContent();
  return {
    metadataBase: siteAddress(seo.siteUrl),
    title: { default: site.title, template: `%s | ${seo.author || `${hero.firstName} ${hero.lastName}`}` },
    description: site.description,
    alternates: { canonical: "/" },
    robots: seo.index ? undefined : { index: false, follow: false },
    verification: {
      google: seo.googleVerification || undefined,
      other: seo.bingVerification ? { "msvalidate.01": seo.bingVerification } : undefined,
    },
    twitter: { card: "summary_large_image", site: seo.twitter || undefined, creator: seo.twitter || undefined },
    icons: { icon: site.favicon, apple: site.favicon === "/images/icon.png" ? "/images/apple-icon.png" : site.favicon },
    openGraph: {
      title: site.title,
      description: site.description,
      siteName: site.title,
      type: "website",
      images: site.shareImage ? [site.shareImage] : undefined,
    },
  };
}

/** The live address from SEO settings, or the original one if it cannot be read. */
function siteAddress(url: string) {
  try {
    return new URL(url);
  } catch {
    return new URL("https://zaids.dev");
  }
}

// Applies a saved theme before the first paint, so the page never flashes the wrong one.
const themeScript = `try{const t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { appearance } = await getContent();
  const css = themeCss(appearance);
  return (
    <html
      lang="en"
      data-theme={appearance.mode}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${instrument.variable} ${bigShoulders.variable} ${signature.variable} antialiased`}
    >
      <head>
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans">
        {children}
      </body>
    </html>
  );
}
