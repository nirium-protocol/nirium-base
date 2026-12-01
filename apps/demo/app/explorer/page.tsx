import type { Metadata } from "next";
import { Explorer } from "./Explorer";

// Its own link preview: a child openGraph replaces the layout's, so the image is listed again.
export const metadata: Metadata = {
  title: "Receipt explorer · Nirium on Base",
  openGraph: {
    type: "website",
    siteName: "Nirium",
    url: "https://nirium.xyz/base/explorer",
    title: "Receipt explorer · Nirium on Base",
    description: "Paste a receipt's CID and check it against Base, in your browser.",
    images: [{ url: "https://nirium.xyz/branding-nirium/png/social-banner-1200x630.png", width: 1200, height: 630, alt: "Nirium on Base: a receipt signed by whoever pays, checked against Base in the browser" }],
  },
  twitter: { card: "summary_large_image", title: "Receipt explorer · Nirium on Base", description: "Paste a receipt's CID and check it against Base, in your browser.", images: ["https://nirium.xyz/branding-nirium/png/social-banner-1200x630.png"] },
};

export default function ExplorerPage() {
  return <Explorer />;
}
