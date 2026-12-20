import Link from "next/link";
import Prose from "@/components/Prose";
import Ads from "@/components/Ads";

export const metadata = {
  title: "About FindPG",
  description: "FindPG lists PGs in Bangalore with the beds that are actually free today, updated by PG owners. Free for owners and for people looking for a room.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
    <Ads />
    <Prose title="About FindPG">
      <p>
        FindPG helps people in Bangalore find a PG with a bed that&apos;s actually free today. Most PG listings say
        &ldquo;vacancy available&rdquo; for months, so people end up calling PG after PG to hear that every bed is taken.
        On FindPG, PG owners update their free beds themselves, room type by room type, and every listing shows when it
        was last updated.
      </p>
      <h2>How it works</h2>
      <ul>
        <li><b>For people looking for a PG:</b> search by area or place, see photos, rent, sharing type, roommates and free beds, then call or WhatsApp the PG directly. There&apos;s no fee and no sign-up.</li>
        <li><b>For PG owners:</b> listing is free, with no subscription and no commission. Owners add their PG, then tap + or − when a bed opens or fills. Enquiries go straight to the owner&apos;s phone and WhatsApp.</li>
        <li><b>If an area has no free beds:</b> you can leave your number to get a WhatsApp message when one opens there.</li>
      </ul>
      <h2>What FindPG is not</h2>
      <p>
        FindPG doesn&apos;t rent rooms, collect rent or take deposits, and it isn&apos;t a broker. Owners are responsible for
        their listings. Some PGs are marked &ldquo;Owner confirmed by FindPG&rdquo; after we&apos;ve spoken to the owner,
        but we don&apos;t inspect every PG, so always visit before you pay anything. Our{" "}
        <Link href="/guides/pg-visit-checklist">PG visit checklist</Link> lists what to check.
      </p>
      <h2>Who runs it</h2>
      <p>
        FindPG is built and run in Bangalore by Sri Nikesh Ramesh, a software developer who has lived in PGs and knows how
        much time the search takes. Questions and ideas are welcome on the <Link href="/contact">contact page</Link>.
      </p>
      <h2>Ads</h2>
      <p>FindPG is free to use and may show ads to cover its running costs. Ads never decide which PGs appear or in what order.</p>
    </Prose>
    </>
  );
}
