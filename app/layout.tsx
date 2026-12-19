import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import VisitPing from "@/components/VisitPing";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { siteName: "FindPG", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  title: { default: "FindPG: PGs in Bangalore with beds free right now", template: "%s · FindPG" },
  description: "Find a PG in Bangalore (Mahadevapura, Whitefield, Koramangala, HSR Layout, Electronic City and more) with beds free right now. Live vacancy updates from PG managers, with photos, rent and sharing type.",
};

export const viewport: Viewport = { themeColor: "#3b3af0", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Owners who are logged in go to their dashboard; everyone else goes straight to sign-up.
  const ownerHref = (await cookies()).has("fp_mgr") ? "/owner" : "/owner/signup";
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        {/* Google AdSense. A plain script tag, not next/script, because AdSense doesn't support the data-nscript attribute next/script adds. */}
        <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5649455952174681" crossOrigin="anonymous"></script>
      </head>
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand" aria-label="FindPG home">
              <img className="mark" src="/icon.png" alt="" width={40} height={40} />
              <span aria-hidden="true">Find<span>PG</span></span>
            </Link>
            <nav aria-label="Main">
              <Link href="/" className="hide-sm">Find a PG</Link>
              <Link href={ownerHref} className="cta">PG owners</Link>
            </nav>
          </div>
        </header>
        <VisitPing />
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap row between" style={{ gap: 16 }}>
            <Link href="/" className="brand" aria-label="FindPG home">
              <img className="mark" src="/icon.png" alt="" width={34} height={34} />
              <span aria-hidden="true">Find<span>PG</span></span>
            </Link>
            <span style={{ opacity: 0.9 }}>Live PG vacancies in Bangalore</span>
            <span className="row" style={{ gap: 16 }}>
              <Link href="/owner/signup">List your PG</Link>
              <Link href="/privacy">Privacy policy</Link>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
