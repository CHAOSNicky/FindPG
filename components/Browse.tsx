"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Listing } from "@/lib/types";
import { GENDERS, SHARING, STALE_DAYS } from "@/lib/constants";
import { distanceKm, inr } from "@/lib/format";
import Stars from "./Stars";
import TimeAgo from "./TimeAgo";
import HeroArt from "./HeroArt";
import Photo from "./Photo";
import { track } from "./Contact";
import { CITIES, DEFAULT_CITY, areaGroups, areaPath, areasOf, cityHome, nearestAreas, resolveArea, type AreaLoc } from "@/lib/areas";
import { inPlace, matchesGender, matchesText } from "@/lib/match";
import WaitlistForm from "./WaitlistForm";
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./MapView"), { ssr: false });

export type HeroStats = {
  totalBeds: number; withBeds: number; today: number; area: string;
  /** Show the bed and PG totals only once there are enough PGs for them to mean something. */
  showTotals: boolean;
  latest: string | null;
};

/** Below this many live PGs, the hero shows the latest update time instead of totals. */
export const TOTALS_FROM = 10;

type Pt = { lat: number; lng: number };

/** Quick filters people ask for most. */
const EXTRA_FILTERS: Record<string, (p: Listing) => boolean> = {
  "Veg food": (p) => p.food === "Veg meals",
  "Non-veg food": (p) => p.food === "Veg & non-veg meals",
  AC: (p) => p.amenities.includes("AC"),
  "Attached bathroom": (p) => p.amenities.includes("Attached bathroom"),
};

const DAY = 86400000;
const bedsFree = (p: Listing) => p.vacancies.reduce((a, v) => a + v.beds_free, 0);
const isStale = (p: Listing, now: number) => now - new Date(p.vacancy_updated_at).getTime() > STALE_DAYS * DAY;
const isFresh = (p: Listing, now: number) => now - new Date(p.vacancy_updated_at).getTime() < DAY;

function minRent(p: Listing, share: string) {
  const v = p.vacancies.filter((x) => x.beds_free > 0 && (!share || x.sharing === share));
  return v.length ? Math.min(...v.map((x) => x.rent)) : null;
}

type Props = {
  listings: Listing[]; serverNow: number; ticker?: React.ReactNode; stats: HeroStats;
  waitToken: string; initialMain?: string; initialPlace?: string; heading?: React.ReactNode;
  /** The city this page is about. Listings are already only this city's. */
  city?: string;
  /** Breadcrumb trail shown above the heading on area pages. */
  crumbs?: React.ReactNode;
};

export default function Browse({ listings, serverNow, ticker, stats, waitToken, initialMain = "", initialPlace = "", heading, city = DEFAULT_CITY, crumbs }: Props) {
  const MAIN_AREAS = areasOf(city);
  const [q, setQ] = useState("");
  const [gender, setGender] = useState("");
  const [share, setShare] = useState("");
  const [maxRent, setMaxRent] = useState("");
  const [me, setMe] = useState<Pt | null>(null);
  const [locMsg, setLocMsg] = useState("");
  const [showFull, setShowFull] = useState(false);
  const [extras, setExtras] = useState<string[]>([]);
  const [mapOn, setMapOn] = useState(false);
  // Saved PGs stay on this phone or browser only; no account needed.
  const [saved, setSaved] = useState<string[]>([]);
  const [onlySaved, setOnlySaved] = useState(false);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem("fp-saved") ?? "[]").filter((x: unknown) => typeof x === "string").slice(0, 100)); } catch { /* private mode */ }
  }, []);
  const toggleSave = (id: string) => setSaved((list) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    try { localStorage.setItem("fp-saved", JSON.stringify(next)); } catch { /* private mode */ }
    if (!next.length) setOnlySaved(false);
    return next;
  });
  const toggleExtra = (x: string) => setExtras((e) => (e.includes(x) ? e.filter((y) => y !== x) : [...e, x]));
  const [mainArea, setMainArea] = useState(initialMain);
  const [place, setPlace] = useState(initialPlace);
  // A search sent from the "page not found" box arrives as ?q=…; the address then goes back to the clean page.
  useEffect(() => {
    const sent = new URLSearchParams(window.location.search).get("q")?.slice(0, 60).trim();
    if (sent) setQ(sent);
  }, []);

  // Keep the address bar on the area's own page, so the link can be shared.
  useEffect(() => {
    const path = mainArea ? areaPath(mainArea, place || undefined, city) : cityHome(city);
    if (window.location.pathname !== path || window.location.search) window.history.replaceState(window.history.state, "", path);
  }, [mainArea, place, city]);

  // Count what people look for (area, place or typed words) once they pause for a moment.
  const searchKey = `${mainArea}|${place}|${q.trim().toLowerCase()}`;
  const sent = useRef(`${initialMain}|${initialPlace}|`);
  const emptyNow = useRef(false);
  useEffect(() => {
    if (!mainArea && !q.trim()) return;
    const t = setTimeout(() => {
      if (sent.current === searchKey) return;
      sent.current = searchKey;
      const body = JSON.stringify({ city, area: mainArea, place, q: q.trim(), empty: emptyNow.current });
      try { navigator.sendBeacon?.("/api/search", new Blob([body], { type: "application/json" })); } catch { /* best-effort */ }
    }, 1500);
    return () => clearTimeout(t);
  }, [searchKey, mainArea, place, q, city]);
  // Area pages count once when opened, too.
  useEffect(() => {
    if (!initialMain) return;
    const body = JSON.stringify({ city, area: initialMain, place: initialPlace, q: "", empty: !listings.some((p) => p.mainArea === initialMain && bedsFree(p) > 0 && (!initialPlace || inPlace(p, initialPlace))) });
    try { navigator.sendBeacon?.("/api/search", new Blob([body], { type: "application/json" })); } catch { /* best-effort */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearFilters() {
    setQ(""); setGender(""); setShare(""); setMaxRent(""); setMainArea(""); setPlace(""); setExtras([]); setOnlySaved(false);
  }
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
    const max = maxRent ? Number(maxRent) : null;
    const matches = listings.filter((p) => {
      if (!matchesGender(p, gender)) return false;
      if (!extras.every((x) => EXTRA_FILTERS[x](p))) return false;
      if (onlySaved && !saved.includes(p.id)) return false;
      if (mainArea && p.mainArea !== mainArea) return false;
      if (place && !inPlace(p, place)) return false;
      return matchesText(p, q);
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
  }, [listings, q, gender, share, maxRent, me, now, mainArea, place, extras, onlySaved, saved]);

  emptyNow.current = available.length === 0;
  const count = (pred: (p: Listing) => boolean) => listings.filter(pred).length;
  // Counts only where there's something to count: "(0)" on 29 areas reads as an empty site.
  const n = (k: number) => (k > 0 ? ` (${k})` : "");
  const nearbyWithBeds = mainArea
    ? nearestAreas(mainArea, city).filter((m) => listings.some((p) => p.mainArea === m.name && bedsFree(p) > 0)).slice(0, 3)
    : [];
  const places = MAIN_AREAS.find((m) => m.name === mainArea)?.places ?? [];

  const filtering = !!(q || gender || share || maxRent || mainArea || extras.length || onlySaved);

  // Empty Chennai areas stay out of the area list, so it never offers a place with nothing in it.
  // Bangalore keeps every area, as before.
  const hideEmpty = city !== DEFAULT_CITY;
  const groups = areaGroups(city)
    .map((g) => ({ ...g, areas: g.areas.filter((m) => !hideEmpty || m.name === mainArea || count((p) => p.mainArea === m.name) > 0) }))
    .filter((g) => g.areas.length);
  const placeOptions = places.filter((pl) => !hideEmpty || pl === place || count((p) => inPlace(p, pl)) > 0);

  const goTo = (a: AreaLoc) => {
    if (a.city === city) { setMainArea(a.main); setPlace(a.place); setQ(""); }
    else window.location.assign(areaPath(a.main, a.place || undefined, a.city));
  };
  // A typed area or place name (or one of its other spellings) that names one spot, this city first.
  const spotFor = (text: string, exactName: boolean): AreaLoc | undefined => {
    const t = text.trim().toLowerCase();
    let found = resolveArea(text);
    if (exactName) found = found.filter((a) => (a.place || a.main).toLowerCase() === t);
    const here = found.filter((a) => a.city === city);
    const pick = here.length ? here : found;
    return pick.length === 1 ? pick[0] : undefined;
  };

  // Picking an area or place name from the suggestions sets the area filter instead of a text search.
  function onSearchInput(v: string) {
    // Only this city's names jump straight to the area; another city's waits for Search.
    const spot = spotFor(v, true);
    if (spot && spot.city === city) { goTo(spot); return; }
    setQ(v);
  }
  // On Search, other spellings count too: "Thuraipakkam" opens Thoraipakkam.
  const otherCitySpot = q ? spotFor(q, false) : undefined;

  return (
    <>
      <header className="hero">
        <div className="wrap">
          <div className="copy">
            {crumbs}
            <p className="kicker"><span className="live-dot" aria-hidden="true" /> Live vacancies · {stats.area}</p>
            {heading ?? <h1>Find a PG in {city === DEFAULT_CITY ? "Bangalore & Chennai" : city} with a bed <em>free right now</em></h1>}
            <p className="lead">PG managers update their free beds here as rooms open up. See photos, rent, sharing type and roommates, then call or WhatsApp the PG.</p>
            <nav className="city-pick" aria-label="City">
              <span>City</span>
              {CITIES.map((c) => (
                <Link key={c} href={cityHome(c)} className="chip" aria-current={c === city ? "page" : undefined}>{c}</Link>
              ))}
            </nav>
            <form className="search" role="search" onSubmit={(e) => {
              e.preventDefault();
              const spot = q ? spotFor(q, false) : undefined;
              if (spot) goTo(spot);
              document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
            }}>
              <label className="sr" htmlFor="q">Search PGs</label>
              <input id="q" type="search" value={q} onChange={(e) => onSearchInput(e.target.value)} list="q-suggest"
                placeholder="Search an area, landmark or PG name" autoComplete="off" />
              <datalist id="q-suggest">
                {MAIN_AREAS.map((m) => <option key={m.name} value={m.name} />)}
                {MAIN_AREAS.flatMap((m) => m.places.filter((pl) => pl !== m.name).map((pl) => <option key={pl} value={pl}>{m.name}</option>))}
                {listings.map((p) => <option key={p.id} value={p.name}>{p.areaLabel}</option>)}
              </datalist>
              <button type="button" className="btn ghost" onClick={nearMe}>Near me</button>
              <button type="submit" className="btn primary">Search</button>
            </form>
            {locMsg && <p className="small" style={{ marginTop: 8, opacity: 0.9 }}>{locMsg}</p>}
            {stats.showTotals ? (
              <div className="counters">
                <div className="counter"><b>{stats.totalBeds}</b><span>beds free now</span></div>
                <div className="counter"><b>{stats.withBeds}</b><span>PGs with space</span></div>
                <div className="counter"><b>{stats.today}</b><span>updated today</span></div>
              </div>
            ) : (
              <p className="owner-line"><span className="live-dot" aria-hidden="true" />
                <span>Free beds updated by PG owners{stats.latest && <> · last update <TimeAgo iso={stats.latest} /></>}</span></p>
            )}
          </div>
          <div className="art"><HeroArt /></div>
        </div>
      </header>

      <section className="band" id="results">
        <div className="wrap">
          {ticker}

          <div className="filters" role="group" aria-label="Filters">
            {groups.length > 0 && <select aria-label="Main area" value={mainArea} onChange={(e) => { setMainArea(e.target.value); setPlace(""); }}>
              <option value="">All areas</option>
              {groups.map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.areas.map((m) => <option key={m.name} value={m.name}>{m.name}{n(count((p) => p.mainArea === m.name))}</option>)}
                </optgroup>
              ))}
            </select>}
            {mainArea && (
              <select aria-label={`Place in ${mainArea}`} value={place} onChange={(e) => setPlace(e.target.value)}>
                <option value="">All of {mainArea}</option>
                {placeOptions.map((pl) => <option key={pl} value={pl}>{pl}{n(count((p) => inPlace(p, pl)))}</option>)}
              </select>
            )}
            <button type="button" className="chip" aria-pressed={!gender} onClick={() => setGender("")}>All</button>
            {GENDERS.map((g) => (
              <button key={g} type="button" className="chip" aria-pressed={gender === g} onClick={() => setGender(gender === g ? "" : g)}>{g}</button>
            ))}
            {saved.length > 0 && (
              <button type="button" className="chip" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)}>♥ Saved ({saved.length})</button>
            )}
            {Object.keys(EXTRA_FILTERS).map((x) => (
              <button key={x} type="button" className="chip" aria-pressed={extras.includes(x)} onClick={() => toggleExtra(x)}>{x}</button>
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
            {filtering && <button type="button" className="btn ghost small" onClick={clearFilters}>Clear filters</button>}
            {available.some((p) => p.lat != null) && (
              <button type="button" className="btn ghost small" aria-pressed={mapOn} onClick={() => setMapOn(!mapOn)}>{mapOn ? "Hide map" : "Map"}</button>
            )}
          </div>

          {mapOn && available.length > 0 && <MapView listings={available} />}

          {available.length ? (
            <div className="grid">{available.map((p, i) => <Card key={p.id} p={p} first={i === 0} share={share} me={me} now={now} saved={saved.includes(p.id)} onSave={toggleSave} />)}</div>
          ) : (
            <div className="empty stack">
              {listings.length === 0 && !mainArea ? <p><b>We&apos;re adding PGs in {stats.area} right now.</b></p>
                : mainArea ? <p><b>No beds free in {place || mainArea} right now.</b></p>
                : filtering ? <p><b>No PG with a free bed matches this.</b></p>
                : <p><b>No beds are free right now.</b></p>}
              {nearbyWithBeds.length > 0 && (
                <p className="row" style={{ gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
                  <span className="muted">Beds free nearby:</span>
                  {nearbyWithBeds.map((m) => (
                    <button key={m.name} type="button" className="chip" onClick={() => { setMainArea(m.name); setPlace(""); }}>{m.name}</button>
                  ))}
                </p>
              )}
              {otherCitySpot && otherCitySpot.city !== city && (
                <p><button type="button" className="btn ghost small" onClick={() => goTo(otherCitySpot)}>
                  {otherCitySpot.place || otherCitySpot.main} is in {otherCitySpot.city}. See PGs there</button></p>
              )}
              {filtering && !mainArea && <p><button type="button" className="btn ghost small" onClick={clearFilters}>Clear filters</button></p>}
              <WaitlistForm key={`${city}|${mainArea}|${place}`} city={city} area={mainArea} place={place} token={waitToken} />
            </div>
          )}

          {full.length > 0 && (
            <>
              <div className="section-title" style={{ marginTop: 30 }}>
                <h2 style={{ fontSize: 20 }}>Full right now</h2>
                <span className="muted small">{full.length} PG{full.length === 1 ? "" : "s"}</span>
                <button className="btn small ghost" onClick={() => setShowFull(!showFull)}>{showFull ? "Hide" : "Show"}</button>
              </div>
              {showFull && <div className="grid">{full.map((p) => <Card key={p.id} p={p} share="" me={me} now={now} saved={saved.includes(p.id)} onSave={toggleSave} />)}</div>}
              {showFull && available.length > 0 && (
                <div className="empty stack" style={{ marginTop: 14 }}>
                  <WaitlistForm key={`full|${city}|${mainArea}|${place}`} city={city} area={mainArea} place={place} token={waitToken} />
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}

function Card({ p, share, me, now, saved, onSave, first = false }: { p: Listing; share: string; me: Pt | null; now: number; saved: boolean; onSave: (id: string) => void; first?: boolean }) {
  const rent = minRent(p, share);
  const beds = bedsFree(p);
  const stale = isStale(p, now);
  const fresh = isFresh(p, now);
  const km = me && p.lat != null && p.lng != null ? distanceKm(me, { lat: p.lat, lng: p.lng }) : null;
  const rooms = p.vacancies.filter((v) => v.beds_free > 0);
  const text = encodeURIComponent(`Hi, I saw ${p.name} on FindPG. Is a bed still free?`);
  return (
    <article className="card pg">
      <Link href={p.path} className="ph" tabIndex={-1} aria-hidden="true">
        {p.photos[0] ? <Photo src={p.photos[0]} alt={`${p.name}, ${p.areaLabel}`} priority={first} sizes="(max-width: 700px) 92vw, (max-width: 1100px) 46vw, 360px" /> : <span className="noimg">No photo yet</span>}
        <span className={`tag g-${p.gender}`}>{p.gender}</span>
        {km !== null && <span className="dist">{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span>}
        {beds > 0 && <span className="freebeds"><span className="live-dot" />{beds} bed{beds === 1 ? "" : "s"} free</span>}
      </Link>
      <div className="bd">
        <h3><Link href={p.path}>{p.name}</Link>
          <button type="button" className="save" aria-pressed={saved} aria-label={saved ? `Remove ${p.name} from saved` : `Save ${p.name}`} onClick={() => onSave(p.id)}>{saved ? "♥ Saved" : "♡ Save"}</button></h3>
        <p className="where">{[p.areaLabel, p.landmark].filter(Boolean).join(" · ")}</p>
        {p.rating && p.rating.count > 0 && (
          <Link href={`${p.path}#reviews`} className="rating-line">
            <Stars value={p.rating.avg} size={15} /> <b>{p.rating.avg.toFixed(1)}</b>
            <span className="muted">({p.rating.count} review{p.rating.count === 1 ? "" : "s"})</span>
          </Link>
        )}
        <p className="price">{rent !== null ? <>{inr(rent)} <small>/ month onwards</small></> : <small>No beds free</small>}</p>
        {p.deposit != null && <p className="deposit">Deposit {p.deposit > 0 ? inr(p.deposit) : "none"}</p>}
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
          <Link href={p.path} className="btn ghost small">View</Link>
          <a className="btn primary small" href={`tel:+91${p.phone}`} onClick={() => track(p.id, "calls")}>Call</a>
          <a className="btn wa small" href={`https://wa.me/91${p.whatsapp || p.phone}?text=${text}`} target="_blank" rel="noopener noreferrer"
            onClick={() => track(p.id, "whatsapps")}>WhatsApp</a>
        </div>
      </div>
    </article>
  );
}
