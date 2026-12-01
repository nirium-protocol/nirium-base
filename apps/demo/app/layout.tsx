import type { Metadata, Viewport } from "next";
import { Inter, Inconsolata } from "next/font/google";
import { Prefs } from "./Prefs";
import "./globals.css";

// Same typefaces as nirium.xyz: Inter for text, Inconsolata for data, hashes and addresses.
// Inter in both styles: the display titles are 900 italic, like nirium.xyz.
const inter = Inter({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-inter" });
const inconsolata = Inconsolata({ subsets: ["latin"], variable: "--font-inconsolata" });

export const metadata: Metadata = {
  title: "Nirium on Base",
  description: "A receipt signed by whoever pays, that anyone can check against Base, in the browser.",
  icons: { icon: "/base/icon.svg" }, // basePath is not added to metadata icons
  robots: { index: false, follow: false },
  // Link previews (Telegram, X, Slack, WhatsApp). Absolute URLs: basePath is not added to metadata
  metadataBase: new URL("https://nirium.xyz"),
  openGraph: {
    type: "website",
    siteName: "Nirium",
    url: "https://nirium.xyz/base",
    title: "Nirium on Base",
    description: "A receipt signed by whoever pays, that anyone can check against Base, in the browser.",
    images: [{ url: "https://nirium.xyz/branding-nirium/png/social-banner-1200x630.png", width: 1200, height: 630, alt: "Nirium on Base: a receipt signed by whoever pays, checked against Base in the browser" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nirium on Base",
    description: "A receipt signed by whoever pays, that anyone can check against Base, in the browser.",
    images: ["https://nirium.xyz/branding-nirium/png/social-banner-1200x630.png"],
  },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

// Sets the theme before paint, from the visitor's choice or their system setting.
const themeScript = `(function(){try{var t=localStorage.getItem('nirium-demo-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className={`${inter.variable} ${inconsolata.variable}`}>
        <Prefs>{children}</Prefs>
      </body>
    </html>
  );
}
