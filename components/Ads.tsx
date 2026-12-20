/**
 * Google AdSense, loaded only on pages with real content (guides, About, PG pages,
 * and listing pages once there are enough PGs). AdSense doesn't allow ads on screens
 * without content: logins, forms, dashboards, empty results or "under construction" pages.
 *
 * A plain script tag, not next/script, because AdSense doesn't support the data-nscript
 * attribute next/script adds. React puts it in the page head once, however many pages use it.
 */
export const ADSENSE_CLIENT = "ca-pub-5649455952174681";

/** Listing pages (home, areas) show ads only once this many PGs are live there. */
export const ADS_MIN_LISTINGS = 6;

export default function Ads() {
  return <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`} crossOrigin="anonymous" />;
}
