"use client";

import { useActionState, useState } from "react";
import { savePg } from "@/app/owner/actions";
import { AMENITIES, FOOD, GENDERS, ROOMMATES, SHARING } from "@/lib/constants";
import { CITIES, areaGroups, areaId, areasOf, cityOf, findMain, mainAreaOf, placeOf } from "@/lib/areas";
import Submit from "./Submit";
import { MEALS, NOTICE, LOCK_IN, VISITORS, type PgDetails } from "@/lib/details";

export type PgFormValues = {
  id?: string;
  name: string;
  area: string;
  gender: string;
  address: string;
  landmark: string;
  phone: string;
  whatsapp: string;
  food: string;
  deposit: string;
  amenities: string[];
  about: string;
  lat: string;
  lng: string;
  vacancies: { sharing: string; rent: string; beds_free: string; roommates: string }[];
  details: PgDetails;
};

const mateFor = (g: string) => (g === "Girls" ? "Female" : g === "Boys" ? "Male" : "Mixed");

export default function PgForm({ initial, detailsReady }: { initial: PgFormValues; detailsReady: boolean }) {
  const [state, act] = useActionState(savePg, undefined);
  const [gender, setGender] = useState(initial.gender);
  const [vac, setVac] = useState(initial.vacancies);
  const [loc, setLoc] = useState({ lat: initial.lat, lng: initial.lng });
  const [locMsg, setLocMsg] = useState("");
  const [city, setCity] = useState(cityOf(initial.area));
  const [mainArea, setMainArea] = useState(mainAreaOf(initial.area));
  const [place, setPlace] = useState(placeOf(initial.area));
  const places = findMain(city, mainArea)?.places ?? [];

  const setRow = (i: number, k: keyof PgFormValues["vacancies"][number], v: string) =>
    setVac((rows) => rows.map((r, n) => (n === i ? { ...r, [k]: v } : r)));

  function useHere() {
    if (!("geolocation" in navigator)) { setLocMsg("This browser can't share location."); return; }
    setLocMsg("Getting location…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLoc({ lat: p.coords.latitude.toFixed(6), lng: p.coords.longitude.toFixed(6) });
        setLocMsg(`Location saved (accurate to about ${Math.round(p.coords.accuracy)} m). Press Save to keep it.`);
      },
      () => setLocMsg("Location is off. Allow location for this site in your browser settings, then try again."),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  return (
    <form action={act} className="stack">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="vacancies" value={JSON.stringify(vac)} />
      <input type="hidden" name="lat" value={loc.lat} />
      <input type="hidden" name="lng" value={loc.lng} />

      <div className="card pad stack">
        <h2 style={{ fontSize: 18 }}>Rooms and free beds</h2>
        <p className="small muted">Add each room type once. Beds free is how many people can move in now; set 0 if that room type is full.</p>
        {vac.map((v, i) => (
          <div key={i} className="vac-edit">
            <label className="field">Sharing
              <select value={v.sharing} onChange={(e) => setRow(i, "sharing", e.target.value)}>
                {SHARING.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="field">Rent / month (₹)
              <input type="number" inputMode="numeric" min={500} value={v.rent} onChange={(e) => setRow(i, "rent", e.target.value)} required />
            </label>
            <label className="field">Beds free
              <input type="number" inputMode="numeric" min={0} value={v.beds_free} onChange={(e) => setRow(i, "beds_free", e.target.value)} required />
            </label>
            <label className="field">Roommates
              <select value={v.roommates} onChange={(e) => setRow(i, "roommates", e.target.value)}>
                {ROOMMATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <button type="button" className="btn small danger" disabled={vac.length === 1}
              onClick={() => setVac((rows) => rows.filter((_, n) => n !== i))}>Remove</button>
          </div>
        ))}
        {vac.length < 8 && (
          <div><button type="button" className="btn small" onClick={() =>
            setVac((rows) => [...rows, { sharing: "Double", rent: "", beds_free: "1", roommates: mateFor(gender) }])}>+ Add room type</button></div>
        )}
      </div>

      <div className="card pad stack">
        <h2 style={{ fontSize: 18 }}>PG details</h2>
        <label className="field">PG name<input type="text" name="name" defaultValue={initial.name} required maxLength={80} /></label>
        <div className="grid2">
          <input type="hidden" name="area" value={areaId(city, mainArea, place)} />
          <label className="field">City
            <select value={city} onChange={(e) => { setCity(e.target.value); setMainArea(areasOf(e.target.value)[0].name); setPlace(""); }}>
              {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="field">Main area
            <select value={mainArea} onChange={(e) => { setMainArea(e.target.value); setPlace(""); }}>
              {areaGroups(city).map((g) => (
                <optgroup key={g.label} label={g.label}>
                  {g.areas.map((m) => <option key={m.name} value={m.name}>{m.name}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="field">Place
            <select value={place} onChange={(e) => setPlace(e.target.value)}>
              <option value="">Somewhere else in {mainArea}</option>
              {places.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </label>
          <label className="field">PG is for
            <select name="gender" value={gender} onChange={(e) => {
              setGender(e.target.value);
              const m = e.target.value === "Co-living" ? null : mateFor(e.target.value);
              if (m) setVac((rows) => rows.map((r) => ({ ...r, roommates: m })));
            }}>
              {GENDERS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
        </div>
        <label className="field">Address<input type="text" name="address" defaultValue={initial.address} maxLength={200} placeholder="Building, street" /></label>
        <label className="field">Nearby landmark<input type="text" name="landmark" defaultValue={initial.landmark} maxLength={120} placeholder="Near the metro, a temple or a tech park" /></label>
        <div className="stack" style={{ background: "var(--soft)", padding: 12, borderRadius: 12 }}>
          <p className="small"><b>Map location</b> {loc.lat ? <span className="badge ok">Saved</span> : <span className="badge">Not set</span>}</p>
          <p className="small muted">Stand at your PG and tap the button, so people searching "Near me" find you.</p>
          <div className="row">
            <button type="button" className="btn small" onClick={useHere}>📍 Use my current location</button>
            {loc.lat && <button type="button" className="btn small" onClick={() => { setLoc({ lat: "", lng: "" }); setLocMsg("Location removed. Press Save to keep this."); }}>Remove</button>}
          </div>
          {locMsg && <p className="small">{locMsg}</p>}
        </div>
        <div className="grid2">
          <label className="field">Phone for calls<input type="tel" name="phone" inputMode="numeric" defaultValue={initial.phone} required /></label>
          <label className="field">WhatsApp number <span className="hint">Leave empty if it's the same.</span><input type="tel" name="whatsapp" inputMode="numeric" defaultValue={initial.whatsapp} /></label>
        </div>
        <div className="grid2">
          <label className="field">Food<select name="food" defaultValue={initial.food}>{FOOD.map((f) => <option key={f}>{f}</option>)}</select></label>
          <label className="field">Deposit (₹) <span className="hint">Optional</span><input type="number" inputMode="numeric" min={0} name="deposit" defaultValue={initial.deposit} /></label>
        </div>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="small" style={{ fontWeight: 600, marginBottom: 8 }}>Amenities</legend>
          <div className="checks">
            {AMENITIES.map((a) => (
              <label key={a}><input type="checkbox" name="amenities" value={a} defaultChecked={initial.amenities.includes(a)} /> {a}</label>
            ))}
          </div>
        </fieldset>
        {detailsReady && (
          <>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="small" style={{ fontWeight: 600, marginBottom: 8 }}>Meals given <span className="hint">Leave empty if no food.</span></legend>
              <div className="checks">
                {MEALS.map((m) => (
                  <label key={m}><input type="checkbox" name="meals" value={m} defaultChecked={initial.details.meals?.includes(m)} /> {m}</label>
                ))}
              </div>
            </fieldset>
            <div className="grid2">
              <label className="field">Gate closing time <span className="hint">Like 10:30 PM, or No curfew.</span>
                <input type="text" name="curfew" maxLength={40} defaultValue={initial.details.curfew ?? ""} placeholder="No curfew" />
              </label>
              <label className="field">Notice period
                <select name="notice" defaultValue={initial.details.notice ?? ""}>{NOTICE.map((o) => <option key={o} value={o}>{o || "Not set"}</option>)}</select>
              </label>
              <label className="field">Lock-in period
                <select name="lock_in" defaultValue={initial.details.lock_in ?? ""}>{LOCK_IN.map((o) => <option key={o} value={o}>{o || "Not set"}</option>)}</select>
              </label>
              <label className="field">Visitors
                <select name="visitors" defaultValue={initial.details.visitors ?? ""}>{VISITORS.map((o) => <option key={o} value={o}>{o || "Not set"}</option>)}</select>
              </label>
            </div>
          </>
        )}
        <label className="field">About the PG <span className="hint">Rules, timings, what's nearby.</span>
          <textarea name="about" defaultValue={initial.about} maxLength={1000} />
        </label>
      </div>

      {state?.error && <p className="msg err" role="alert">{state.error}</p>}
      {state?.ok && <p className="msg ok" role="status">{state.ok}</p>}
      <div><Submit className="btn primary" pendingText="Saving…">{initial.id ? "Save changes" : "Save and add photos"}</Submit></div>
    </form>
  );
}
