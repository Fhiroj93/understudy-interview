import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/config/site";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const display = localFont({ src: "./fonts/gloock.woff2", variable: "--font-display", weight: "400", adjustFontFallback: "Times New Roman" });
const text = localFont({ src: "./fonts/karla.woff2", variable: "--font-text", weight: "400 800" });
const code = localFont({
  src: [
    { path: "./fonts/courier-prime.woff2", weight: "400" },
    { path: "./fonts/courier-prime-bold.woff2", weight: "700" },
  ],
  variable: "--font-code",
  // Only the coding round needs it.
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.author.name, url: site.author.github }],
  creator: site.author.name,
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.name, title: site.title, description: site.description, locale: "en" },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbefe6" },
    { media: "(prefers-color-scheme: dark)", color: "#2a0412" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="light" className={`${display.variable} ${text.variable} ${code.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
