import Link from "next/link";
import { REGION } from "@/lib/constants";
import { SITE_HOST, CONTACT_EMAIL } from "@/lib/site";

export const metadata = { title: "Privacy policy", description: "How FindPG collects and uses information, including cookies used for ads.", alternates: { canonical: "/privacy" } };

const UPDATED = "19 December 2026";

export default function Privacy() {
  const contact = CONTACT_EMAIL;
  return (
    <div className="wrap" style={{ marginTop: 18 }}>
      <article className="card pad legal">
        <h1 style={{ fontSize: "clamp(26px, 6vw, 34px)" }}>Privacy policy</h1>
        <p className="muted small">Last updated {UPDATED}</p>

        <p>
          FindPG ({SITE_HOST}) lists PGs in {REGION} with their free beds, so people looking for a
          room can find one and contact the PG directly. This page explains what information FindPG collects, why, and the
          choices you have.
        </p>

        <h2>Information you give us</h2>
        <ul>
          <li><b>PG managers:</b> your name, mobile number and a password when you sign up. We keep only a scrambled (hashed) version of the password, never the password itself.</li>
          <li><b>PG listings:</b> the PG&apos;s name, address, landmark, map location, contact and WhatsApp numbers, photos, rooms, rent, free beds and amenities. These are shown publicly on the site, because that&apos;s the point of a listing.</li>
          <li><b>Reviews:</b> the name, star rating and comment you write. Reviews are public on the PG&apos;s page. You don&apos;t need an account to post one.</li>
          <li><b>Bed alerts (waitlist):</b> if you ask to be told when a bed opens in an area, we keep your mobile number, the area you picked, and the budget and sharing type if you chose them. Only the FindPG team sees it, and we use it only to message you about beds in that area.</li>
        </ul>

        <h2>Information collected automatically</h2>
        <ul>
          <li><b>Enquiry counts:</b> we count page views and taps on Call and WhatsApp for each PG, so its manager can see how many people are interested. These are totals per PG, not a record of who you are.</li>
          <li><b>Spam and security checks:</b> to stop spam and password guessing, we keep a keyed, one-way code made from your internet (IP) address when you post a review, and a short record of login attempts with the phone number and IP address used. Old login records are cleared regularly.</li>
          <li><b>Search counts:</b> we count which areas and words people search for each day, and how many searches found no free bed, so we know where to add PGs. These counts aren&apos;t linked to you, your device or your IP address.</li>
          <li><b>Listing reports:</b> if you report a listing, we keep the reason, your note and a keyed one-way code of your IP address, used only to stop spam.</li>
          <li><b>Visitor counts:</b> we count how many different visitors come each day and each month. To tell visitors apart, we keep a keyed, one-way code made from your IP address and browser type. The code changes every day and every month, so it can&apos;t be used to follow you over time.</li>
          <li><b>Server logs:</b> our hosting provider keeps standard technical logs, such as IP address, browser type and the pages requested, to run and protect the site.</li>
        </ul>

        <h2>Cookies</h2>
        <p>FindPG uses a few cookies of its own:</p>
        <ul>
          <li><b>fp_mgr</b> and <b>fp_adm</b> keep PG managers and the site admin logged in.</li>
          <li><b>fp_rv</b> is a random code that limits each browser to one review a day.</li>
          <li><b>Saved PGs:</b> PGs you save with the heart stay in your browser&apos;s own storage on your device. We don&apos;t receive that list.</li>
        </ul>

        <h2>Advertising</h2>
        <p>FindPG shows ads served by Google AdSense, which helps keep the site free.</p>
        <ul>
          <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
          <li>Google&apos;s use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.</li>
          <li>You may opt out of personalised advertising by visiting <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>. You can also opt out of some other vendors&apos; use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">aboutads.info</a>.</li>
          <li>To learn more, see <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">how Google uses information from sites that use its services</a>.</li>
        </ul>
        <p>If you visit from the European Economic Area, the UK or Switzerland, you may be asked for your consent before ad cookies are used.</p>

        <h2>Other services we use</h2>
        <ul>
          <li><b>Vercel</b> hosts the website.</li>
          <li><b>Supabase</b> stores the database and photos.</li>
          <li><b>Google Fonts</b> provides the site&apos;s fonts, so your browser contacts Google to load them.</li>
          <li><b>OpenStreetMap</b> draws the map of PGs, and the map code loads from <b>unpkg</b>, only when you tap Map. Your browser then contacts them to load the map.</li>
          <li><b>Google Maps</b> opens only when you tap &ldquo;Open in Google Maps&rdquo;, and <b>WhatsApp</b> only when you tap a WhatsApp button. Those services have their own privacy policies.</li>
        </ul>

        <h2>How we use information</h2>
        <p>
          We use this information to show PG listings and reviews, let managers keep their vacancies up to date, show managers
          their enquiry counts, keep accounts secure, stop spam, and show ads. We don&apos;t sell your personal information.
        </p>

        <h2>How long we keep it</h2>
        <p>
          Manager accounts and listings stay until the manager removes the PG or the account is removed. Reviews stay until
          the admin deletes them. Waitlist numbers stay until you ask us to remove yours, or until we clear old requests. Removing a PG deletes its photos, enquiry counts and reviews.
        </p>

        <h2>Your choices</h2>
        <ul>
          <li>PG managers can edit or remove their PG at any time from their dashboard.</li>
          <li>You can clear or block cookies in your browser settings. If you do, logins and the review limit won&apos;t work in that browser.</li>
          <li>To ask about your information, or to have a review, account or waitlist number removed, {contact ? <>email <a href={`mailto:${contact}`}>{contact}</a>.</> : <>contact FindPG.</>}</li>
        </ul>

        <h2>Contact</h2>
        <p>For any question about this policy or your information, email <a href={`mailto:${contact}`}>{contact}</a>.</p>

        <h2>Changes</h2>
        <p>If this policy changes, we&apos;ll update this page and the date at the top.</p>

        <p className="small" style={{ marginTop: 18 }}><Link href="/">← Back to FindPG</Link></p>
      </article>
    </div>
  );
}
