import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import VisitPing from "@/components/VisitPing";

// Fonts are served from our own domain with font-display: swap, so text never waits on Google Fonts.
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], display: "swap", variable: "--font-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], display: "swap", variable: "--font-jakarta" });

// Search Console and Bing Webmaster codes, if you use the meta-tag way to verify. Set them in Vercel, or paste them here.
const googleVerify = process.env.GOOGLE_SITE_VERIFICATION?.trim() || "";
const bingVerify = process.env.BING_SITE_VERIFICATION?.trim() || "";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "FindPG",
  // Plain, query-free icon addresses: Google wants a square icon in a multiple of 48px.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  verification: {
    ...(googleVerify ? { google: googleVerify } : {}),
    ...(bingVerify ? { other: { "msvalidate.01": bingVerify } } : {}),
  },
  openGraph: { siteName: "FindPG", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  // Tells AdSense this site is ours on every page. The ad script itself loads only on content pages (components/Ads.tsx).
  other: { "google-adsense-account": "ca-pub-5649455952174681" },
  title: { default: "FindPG: PGs in Bangalore & Chennai with beds free right now", template: "%s · FindPG" },
  description: "Find a PG in Bangalore (Mahadevapura, Whitefield, Koramangala, HSR Layout, Electronic City and more) or Chennai (Sholinganallur, Velachery, Porur, Tambaram, Anna Nagar and more) with beds free right now. Live vacancy updates from PG managers, with photos, rent and sharing type.",
};

export const viewport: Viewport = { themeColor: "#3b3af0", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Owners who are logged in go to their dashboard; everyone else goes straight to sign-up.
  const ownerHref = (await cookies()).has("fp_mgr") ? "/owner" : "/owner/signup";
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand" aria-label="FindPG home">
              <img className="mark" src="/icon.png" alt="" width={40} height={40} fetchPriority="low" decoding="async" />
              <span aria-hidden="true">Find<span>PG</span></span>
            </Link>
            <nav aria-label="Main">
              <Link href="/" className="hide-sm">Find a PG</Link>
              <Link href="/guides" className="hide-sm">Guides</Link>
              <Link href={ownerHref} className="cta">PG owners</Link>
            </nav>
          </div>
        </header>
        <VisitPing />
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap row between" style={{ gap: 16 }}>
            <Link href="/" className="brand" aria-label="FindPG home">
              <img className="mark" src="/icon.png" alt="" width={34} height={34} loading="lazy" decoding="async" />
              <span aria-hidden="true">Find<span>PG</span></span>
            </Link>
            <span style={{ opacity: 0.9 }}>Live PG vacancies in Bangalore &amp; Chennai</span>
            <nav className="row foot-links" style={{ gap: 16, flexWrap: "wrap" }} aria-label="Footer">
              <Link href="/about">About</Link>
              <Link href="/guides">Guides</Link>
              <Link href="/owner/signup">List your PG</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
