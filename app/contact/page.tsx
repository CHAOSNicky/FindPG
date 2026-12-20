import Link from "next/link";
import Prose from "@/components/Prose";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata = {
  title: "Contact FindPG",
  description: "Contact FindPG about a listing, your PG owner account, a review or anything else.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <Prose title="Contact FindPG">
      <p>Email <a href={`mailto:${CONTACT_EMAIL}`}><b>{CONTACT_EMAIL}</b></a>. We usually reply within a day.</p>
      <h2>What to write about</h2>
      <ul>
        <li><b>A listing that&apos;s wrong:</b> use &ldquo;Report this listing&rdquo; on the PG&apos;s page, or email us with the PG&apos;s name.</li>
        <li><b>PG owners:</b> forgot your password, want to change your number or need help with your listing? Email us from any address with your PG&apos;s name and mobile number.</li>
        <li><b>Reviews:</b> to ask for a review to be removed, tell us the PG and the reviewer&apos;s name.</li>
        <li><b>Your information:</b> to see or remove information we hold about you, including a waitlist number, see our <Link href="/privacy">privacy policy</Link>.</li>
      </ul>
      <h2>Looking for a room?</h2>
      <p>Please call or WhatsApp the PG directly from its page. FindPG doesn&apos;t book rooms or take payments.</p>
    </Prose>
  );
}
