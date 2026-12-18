"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { GENDERS, SHARING, STALE_DAYS } from "@/lib/constants";
import { distanceKm, inr } from "@/lib/format";
import TimeAgo from "./TimeAgo";

type Pt = { lat: number; lng: number };

const DAY = 86400000;
const bedsFree = (p: Listing) => p.vacancies.reduce((a, v) => a + v.beds_free, 0);
const isStale = (p: Listing, now: number) => now - new Date(p.vacancy_updated_at).getTime() > STALE_DAYS * DAY;
const isFresh = (p: Listing, now: number) => now - new Date(p.vacancy_updated_at).getTime() < DAY;

function minRent(p: Listing, share: string) {
  const v = p.vacancies.filter((x) => x.beds_free > 0 && (!share || x.sharing === share));
  return v.length ? Math.min(...v.map((x) => x.rent)) : null;
}

export default function Browse({ listings, serverNow, ticker }: { listings: Listing[]; serverNow: number; ticker?: React.ReactNode }) {
  const [q, setQ] = useState("");
  const [gender, setGender] = useState("");
  const [share, setShare] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [me, setMe] = useState<Pt | null>(null);
  const [locMsg, setLocMsg] = useState("");
  const [showFull, setShowFull] = useState(false);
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
      if (words.length) {
        const hay = [p.name, p.area, p.address, p.landmark, p.gender, p.food, ...p.amenities].join(" ").toLowerCase();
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
  }, [listings, q, gender, share, maxRent, me, now]);

  const filtering = !!(q || gender || share || maxRent);

  return (
    <>
      <div className="wrap">
        <form className="searchbar" role="search" onSubmit={(e) => e.preventDefault()} style={{ marginTop: -26, position: "relative", boxShadow: "var(--shadow)", border: "1px solid var(--line)" }}>
          <label className="sr" htmlFor="q">Search PGs</label>
          <input id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder="Search a street, landmark or PG name" autoComplete="off" />
          <button type="button" className="btn amber near" onClick={nearMe}>📍 Near me</button>
        </form>
        {locMsg && <p className="small muted" style={{ marginTop: 8 }}>{locMsg}</p>}
        {me && <p className="small" style={{ marginTop: 8 }}>Sorted by distance from you. <button className="btn small" onClick={() => setMe(null)}>Clear</button></p>}
        {ticker}

        <div className="filters" role="group" aria-label="Filters">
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
          <span className="muted small">{available.length} PG{available.length === 1 ? "" : "s"} · freshest updates first</span>
        </div>

        {available.length ? (
          <div className="grid">{available.map((p) => <Card key={p.id} p={p} share={share} me={me} now={now} />)}</div>
        ) : (
          <div className="card empty">
            {filtering ? "No PG with a free bed matches this. Try fewer filters." : "No beds are free right now. Check back soon: PGs update their vacancies here as beds open up."}
          </div>
        )}

        {full.length > 0 && (
          <>
            <div className="section-title">
              <h2 style={{ fontSize: 18 }}>Full right now</h2>
              <span className="muted small">{full.length} PG{full.length === 1 ? "" : "s"}</span>
              <button className="btn small" onClick={() => setShowFull(!showFull)}>{showFull ? "Hide" : "Show"}</button>
            </div>
            {showFull && <div className="grid">{full.map((p) => <Card key={p.id} p={p} share="" me={me} now={now} />)}</div>}
          </>
        )}
      </div>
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
  return (
    <Link href={`/pg/${p.id}`} className="card pg">
      <div className="ph">
        {p.photos[0] ? <img src={p.photos[0]} alt={`${p.name} photo`} loading="lazy" /> : <div className="noimg">No photo yet</div>}
        <div className="over">
          <span className="badge navy" style={{ background: "#fff" }}>{p.gender}</span>
          {beds > 0 && <span className="badge ok" style={{ background: "#fff" }}>{beds} bed{beds === 1 ? "" : "s"} free</span>}
        </div>
      </div>
      <div className="bd">
        <h3>{p.name}</h3>
        <p className="where">{[p.landmark, p.area].filter(Boolean).join(" · ")}{km !== null ? ` · ${km < 1 ? Math.round(km * 1000) + " m" : km.toFixed(1) + " km"} away` : ""}</p>
        <div className="beds">
          {rooms.length
            ? rooms.map((v) => <span key={v.id} className="bed">{v.sharing} · {v.beds_free} free</span>)
            : <span className="bed full">Full right now</span>}
        </div>
        <p className="price">{rent !== null ? <>{inr(rent)} <small>/ month onwards</small></> : <small>No beds free</small>}</p>
        <p className={`updated${fresh ? " fresh" : ""}`}>
          <span className={`live-dot${fresh ? "" : " grey"}`} aria-hidden="true" />
          <TimeAgo iso={p.vacancy_updated_at} prefix="Vacancy updated " />
        </p>
        {stale && <p className="stale-note">Vacancy may be out of date. Call to check.</p>}
      </div>
    </Link>
  );
}
