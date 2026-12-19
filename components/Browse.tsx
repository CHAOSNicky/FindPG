"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { GENDERS, SHARING, STALE_DAYS } from "@/lib/constants";
import { distanceKm, inr } from "@/lib/format";
import Stars from "./Stars";
import TimeAgo from "./TimeAgo";
import HeroArt from "./HeroArt";
import { track } from "./Contact";
import { MAIN_AREAS, AREA_GROUPS } from "@/lib/areas";

export type HeroStats = { totalBeds: number; withBeds: number; today: number; area: string };

type Pt = { lat: number; lng: number };

const DAY = 86400000;
const bedsFree = (p: Listing) => p.vacancies.reduce((a, v) => a + v.beds_free, 0);
const isStale = (p: Listing, now: number) => now - new Date(p.vacancy_updated_at).getTime() > STALE_DAYS * DAY;
const isFresh = (p: Listing, now: number) => now - new Date(p.vacancy_updated_at).getTime() < DAY;

function minRent(p: Listing, share: string) {
  const v = p.vacancies.filter((x) => x.beds_free > 0 && (!share || x.sharing === share));
  return v.length ? Math.min(...v.map((x) => x.rent)) : null;
}

export default function Browse({ listings, serverNow, ticker, stats }: { listings: Listing[]; serverNow: number; ticker?: React.ReactNode; stats: HeroStats }) {
  const [q, setQ] = useState("");
  const [gender, setGender] = useState("");
  const [share, setShare] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [me, setMe] = useState<Pt | null>(null);
  const [locMsg, setLocMsg] = useState("");
  const [showFull, setShowFull] = useState(false);
  const [mainArea, setMainArea] = useState("");
  const [place, setPlace] = useState("");
  const now = serverNow;

  function nearMe() {
    if (!("geolocation" in navigator)) { setLocMsg("Your browser can't share location."); return; }
    setLocMsg("Finding where you are…");
    navigator.geolocation.getCurrentPosition(
      (pos) => { setMe({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setLocMsg(""); },
      () => setLocMsg("Location is off. Allow location for this site, or search by street or landmark."),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }

  const { available, full } = useMemo(() => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const max = maxRent ? Number(maxRent) : null;
    const matches = listings.filter((p) => {
      if (gender && p.gender !== gender) return false;
      if (mainArea && p.mainArea !== mainArea) return false;
      if (place && p.area !== place) return false;
      if (words.length) {
        const hay = [p.name, p.area, p.mainArea, p.address, p.landmark, p.gender, p.food, ...p.amenities].join(" ").toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const hasBed = (p: Listing) => {
      const r = minRent(p, share);
      return r !== null && (max === null || r <= max);
    };
    const dist = (p: Listing) => (me && p.lat != null && p.lng != null ? distanceKm(me, { lat: p.lat, lng: p.lng }) : Infinity);
    const byFreshness = (a: Listing, b: Listing) => {
      // Stale PGs (not updated for a week) always go below fresh ones.
      const s = Number(isStale(a, now)) - Number(isStale(b, now));
      if (s) return s;
      if (me) {
        const d = dist(a) - dist(b);
        if (d) return d;
      }
      return new Date(b.vacancy_updated_at).getTime() - new Date(a.vacancy_updated_at).getTime();
    };
    const available = matches.filter(hasBed).sort(byFreshness);
    const full = matches
      .filter((p) => !hasBed(p) && !share && max === null)
      .sort(byFreshness);
    return { available, full };
  }, [listings, q, gender, share, maxRent, me, now, mainArea, place]);

  const count = (pred: (p: Listing) => boolean) => listings.filter(pred).length;
  const places = MAIN_AREAS.find((m) => m.name === mainArea)?.places ?? [];

  const filtering = !!(q || gender || share || maxRent || mainArea);

  return (
    <>
      <header className="hero">
        <div className="wrap">
          <div className="copy">
            <p className="kicker"><span className="live-dot" aria-hidden="true" /> Live vacancies · {stats.area}</p>
            <h1>Find a PG with a bed <em>free right now</em></h1>
            <p className="lead">PG managers update their free beds here as rooms open up. See photos, rent, sharing type and roommates, then call or WhatsApp the PG.</p>
            <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }); }}>
              <label className="sr" htmlFor="q">Search PGs</label>
              <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)}
                placeholder="Search a street, landmark or PG name" autoComplete="off" />
              <button type="button" className="btn ghost" onClick={nearMe}>Near me</button>
              <button type="submit" className="btn primary">Search</button>
            </form>
            {locMsg && <p className="small" style={{ marginTop: 8, opacity: 0.9 }}>{locMsg}</p>}
            <div className="counters">
              <div className="counter"><b>{stats.totalBeds}</b><span>beds free now</span></div>
              <div className="counter"><b>{stats.withBeds}</b><span>PGs with space</span></div>
              <div className="counter"><b>{stats.today}</b><span>updated today</span></div>
            </div>
          </div>
          <div className="art"><HeroArt /></div>
        </div>
      </header>

      <section className="band" id="results">
        <div className="wrap">
          {ticker}

          <div className="filters" role="group" aria-label="Filters">
            <select aria-label="Main area" value={mainArea} onChange={(e) => { setMainArea(e.target.value); setPlace(""); }}>
              <option value="">All areas</option>
              {AREA_GROUPS.map((g) => (
                <optgroup key={g.region} label={`${g.region} Bangalore`}>
                  {g.areas.map((m) => <option key={m.name} value={m.name}>{m.name} ({count((p) => p.mainArea === m.name)})</option>)}
                </optgroup>
              ))}
            </select>
            {mainArea && (
              <select aria-label={`Place in ${mainArea}`} value={place} onChange={(e) => setPlace(e.target.value)}>
                <option value="">All of {mainArea}</option>
                {places.map((pl) => <option key={pl} value={pl}>{pl} ({count((p) => p.area === pl)})</option>)}
              </select>
            )}
            <button type="button" className="chip" aria-pressed={!gender} onClick={() => setGender("")}>All</button>
            {GENDERS.map((g) => (
              <button key={g} type="button" className="chip" aria-pressed={gender === g} onClick={() => setGender(gender === g ? "" : g)}>{g}</button>
            ))}
            <select aria-label="Sharing type" value={share} onChange={(e) => setShare(e.target.value)}>
              <option value="">Any sharing</option>
              {SHARING.map((s) => <option key={s} value={s}>{s} sharing</option>)}
            </select>
            <select aria-label="Maximum rent" value={maxRent} onChange={(e) => setMaxRent(e.target.value)}>
              <option value="">Any rent</option>
              {[6000, 8000, 10000, 12000, 15000, 20000].map((r) => <option key={r} value={r}>Up to {inr(r)}</option>)}
            </select>
          </div>

          <div className="section-title">
            <span className="live-dot" aria-hidden="true" />
            <h2>Beds free right now</h2>
            {listings.length > 0 && <span className="muted small">{available.length} PG{available.length === 1 ? "" : "s"} · freshest updates first</span>}
            {me && <span className="pill">Sorted by distance <button type="button" onClick={() => setMe(null)}>Clear</button></span>}
            {q && <span className="pill">“{q}” <button type="button" onClick={() => setQ("")}>Clear</button></span>}
          </div>

          {available.length ? (
            <div className="grid">{available.map((p) => <Card key={p.id} p={p} share={share} me={me} now={now} />)}</div>
          ) : (
            <div className="empty">
              {listings.length === 0 ? <><p><b>We&apos;re adding PGs in {stats.area} right now.</b></p><p>Check back soon, new listings go up every day.</p></> : filtering ? <><p><b>No PG with a free bed matches this.</b></p><p>Try fewer filters or tap Near me.</p></> : <><p><b>No beds are free right now.</b></p><p>Check back soon: PGs update their vacancies here as beds open up.</p></>}
            </div>
          )}

          {full.length > 0 && (
            <>
              <div className="section-title" style={{ marginTop: 30 }}>
                <h2 style={{ fontSize: 20 }}>Full right now</h2>
                <span className="muted small">{full.length} PG{full.length === 1 ? "" : "s"}</span>
                <button className="btn small ghost" onClick={() => setShowFull(!showFull)}>{showFull ? "Hide" : "Show"}</button>
              </div>
              {showFull && <div className="grid">{full.map((p) => <Card key={p.id} p={p} share="" me={me} now={now} />)}</div>}
            </>
          )}
        </div>
      </section>
    </>
  );
}

function Card({ p, share, me, now }: { p: Listing; share: string; me: Pt | null; now: number }) {
  const rent = minRent(p, share);
  const beds = bedsFree(p);
  const stale = isStale(p, now);
  const fresh = isFresh(p, now);
  const km = me && p.lat != null && p.lng != null ? distanceKm(me, { lat: p.lat, lng: p.lng }) : null;
  const rooms = p.vacancies.filter((v) => v.beds_free > 0);
  const text = encodeURIComponent(`Hi, I saw ${p.name} on FindPG. Is a bed still free?`);
  return (
    <article className="card pg">
      <Link href={`/pg/${p.id}`} className="ph" tabIndex={-1} aria-hidden="true">
        {p.photos[0] ? <img src={p.photos[0]} alt="" loading="lazy" /> : <span className="noimg">No photo yet</span>}
        <span className={`tag g-${p.gender}`}>{p.gender}</span>
        {km !== null && <span className="dist">{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>}
        {beds > 0 && <span className="freebeds"><span className="live-dot" />{beds} bed{beds === 1 ? "" : "s"} free</span>}
      </Link>
      <div className="bd">
        <h3><Link href={`/pg/${p.id}`}>{p.name}</Link></h3>
        <p className="where">{[p.areaLabel, p.landmark].filter(Boolean).join(" · ")}</p>
        {p.rating && p.rating.count > 0 && (
          <Link href={`/pg/${p.id}#reviews`} className="rating-line">
            <Stars value={p.rating.avg} size={15} /> <b>{p.rating.avg.toFixed(1)}</b>
            <span className="muted">({p.rating.count} review{p.rating.count === 1 ? "" : "s"})</span>
          </Link>
        )}
        <p className="price">{rent !== null ? <>{inr(rent)} <small>/ month onwards</small></> : <small>No beds free</small>}</p>
        <div className="vac">
          {rooms.length
            ? rooms.map((v) => <span key={v.id}>{v.sharing} · {v.beds_free} free</span>)
            : <span className="none">Full right now</span>}
        </div>
        <p className={`updated${fresh ? " fresh" : ""}`}>
          <span className={`live-dot${fresh ? "" : " grey"}`} aria-hidden="true" />
          <TimeAgo iso={p.vacancy_updated_at} prefix="Vacancy updated " />
        </p>
        {stale && <p className="stale-note">Vacancy may be out of date. Call to check.</p>}
        <div className="acts">
          <Link href={`/pg/${p.id}`} className="btn primary small">View PG</Link>
          <a className="btn wa small" href={`https://wa.me/91${p.whatsapp || p.phone}?text=${text}`} target="_blank" rel="noopener noreferrer"
            onClick={() => track(p.id, "whatsapps")}>WhatsApp</a>
        </div>
      </div>
    </article>
  );
}
