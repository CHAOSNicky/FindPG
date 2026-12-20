import Link from "next/link";
import { notFound } from "next/navigation";
import { requireManager } from "@/lib/session";
import { pgById, vacanciesFor, hasDetails } from "@/lib/listings";
import { GOOD_PHOTOS } from "@/lib/details";
import { publicUrl } from "@/lib/db";
import { isUuid } from "@/lib/format";
import { formFrom } from "@/lib/pgform";
import PgForm from "@/components/PgForm";
import PhotoManager from "@/components/PhotoManager";

export const metadata = { title: "Edit your PG", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Page({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }>;
}) {
  const me = await requireManager();
  const { id } = await params;
  const isNew = (await searchParams).new === "1";
  if (!isUuid(id)) notFound();
  const pg = await pgById(id);
  if (!pg || pg.manager_id !== me.id) notFound();
  const vac = (await vacanciesFor([pg.id])).get(pg.id) ?? [];

  return (
    <div className="wrap stack" style={{ maxWidth: 820 }}>
      <div className="dash-head">
        <h1 style={{ fontSize: 24 }}>{pg.name}</h1>
        <div className="row"><Link href={`/pg/${pg.id}`} className="btn small">View on site</Link><Link href="/owner" className="small">← Dashboard</Link></div>
      </div>
      {isNew && <p className="msg ok">Your PG is saved and live on FindPG. Now add photos so people can see the rooms.</p>}
      <div className="card pad stack">
        <h2 style={{ fontSize: 18 }}>Photos</h2>
        {pg.photos.length < GOOD_PHOTOS && (
          <p className="msg warn">Add at least {GOOD_PHOTOS} photos: a room, a bed, the bathroom and the building or dining area. PGs with real room photos get far more calls.</p>
        )}
        <PhotoManager pgId={pg.id} photos={pg.photos.map((p) => ({ path: p, url: publicUrl(p) }))} />
      </div>
      <PgForm initial={formFrom(pg, vac)} detailsReady={await hasDetails()} />
    </div>
  );
}
