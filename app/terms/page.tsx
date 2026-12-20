import Link from "next/link";
import Prose from "@/components/Prose";
import { CONTACT_EMAIL, SITE_HOST } from "@/lib/site";

export const metadata = {
  title: "Terms of use",
  description: "The rules for using FindPG, for people looking for a PG and for PG owners who list on it.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return (
    <Prose title="Terms of use" updated="20 December 2026">
      <p>
        These terms cover your use of FindPG ({SITE_HOST}). By using the site you agree to them. If you don&apos;t agree,
        please don&apos;t use FindPG.
      </p>
      <h2>What FindPG does</h2>
      <p>
        FindPG is a free listing site. It shows PGs and their free beds as their owners enter them, and lets you contact
        the PG directly. FindPG isn&apos;t a party to any agreement between you and a PG, doesn&apos;t collect rent or
        deposits, and isn&apos;t a broker or agent.
      </p>
      <h2>For people looking for a PG</h2>
      <ul>
        <li>Listings, rent, free beds and photos come from PG owners. They can change at any time, and we can&apos;t promise they&apos;re accurate or complete.</li>
        <li>Visit a PG and check the room, the agreement and the owner before you pay any money. FindPG isn&apos;t responsible for payments you make to a PG.</li>
        <li>Reviews must be your own honest experience of the PG. Don&apos;t post reviews for money, about PGs you haven&apos;t stayed in, or that are abusive, false or share anyone&apos;s private details.</li>
      </ul>
      <h2>For PG owners</h2>
      <ul>
        <li>You must own or be allowed to manage the PG you list, and give a phone number you can be reached on.</li>
        <li>Keep your listing true: real photos of your PG, the real rent, and free beds that are actually free. Update it when things change.</li>
        <li>You&apos;re responsible for following the laws and licences that apply to running your PG.</li>
        <li>Keep your password and one-tap update links to yourself. You&apos;re responsible for changes made with them.</li>
      </ul>
      <h2>Things you must not do</h2>
      <ul>
        <li>List a place that doesn&apos;t exist, isn&apos;t yours to list, or that you don&apos;t intend to rent.</li>
        <li>Ask for money before a visit using a FindPG listing, or use FindPG to cheat anyone.</li>
        <li>Post content that is illegal, hateful, discriminatory, sexual or misleading.</li>
        <li>Copy the site&apos;s listings in bulk, send spam to owners, or try to break or overload the site.</li>
      </ul>
      <h2>Removing content and accounts</h2>
      <p>
        We may edit, hide or remove any listing, review or account that breaks these terms or that we believe could harm
        people using FindPG, with or without notice. Owners can remove their own PGs at any time from their dashboard.
      </p>
      <h2>Limits on our responsibility</h2>
      <p>
        FindPG is provided as it is, without any promise that it will always be available or free of mistakes. As far as the
        law allows, FindPG isn&apos;t liable for any loss that comes from using the site, from a listing, or from dealings
        between people looking for a PG and PG owners.
      </p>
      <h2>Changes</h2>
      <p>We may update these terms. The date at the top shows when they last changed. Using FindPG after a change means you accept the new terms.</p>
      <h2>Law and contact</h2>
      <p>
        These terms are governed by the laws of India. Questions? Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        See also our <Link href="/privacy">privacy policy</Link>.
      </p>
    </Prose>
  );
}
