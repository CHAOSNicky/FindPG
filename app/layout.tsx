import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "FindPG: PGs with beds free right now", template: "%s · FindPG" },
  description: "Find a PG in Singayyanapalya, Bangalore with beds free right now. Live vacancy updates from PG managers, with photos, rent and sharing type.",
};

export const viewport: Viewport = { themeColor: "#0d2b5e", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="brand" aria-label="FindPG home">
              <img className="mark" src="/icon.png" alt="" width={38} height={38} />
              <img className="word" src="/wordmark.png" alt="FindPG" width={100} height={26} />
            </Link>
            <nav aria-label="Main">
              <Link href="/">Find a PG</Link>
              <Link href="/owner" className="cta">PG owners</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="foot">
          <div className="wrap row between">
            <span>FindPG · Live PG vacancies in Singayyanapalya, Bangalore</span>
            <Link href="/owner">List your PG</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
