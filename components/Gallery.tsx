"use client";
import { useState } from "react";
import Photo from "./Photo";

export default function Gallery({ photos, name, where = "" }: { photos: string[]; name: string; where?: string }) {
  const [i, setI] = useState(0);
  if (!photos.length) return <div className="card empty" style={{ aspectRatio: "16/9", display: "grid", placeItems: "center" }}>No photos yet</div>;
  const label = where ? `${name}, ${where}` : name;
  return (
    <div>
      <div style={{ position: "relative", aspectRatio: "4 / 3", borderRadius: 16, overflow: "hidden", background: "var(--soft)" }}>
        <Photo key={photos[i]} src={photos[i]} alt={`${label}, photo ${i + 1} of ${photos.length}`} priority={i === 0}
          sizes="(max-width: 900px) 100vw, 560px" />
      </div>
      {photos.length > 1 && (
        <div className="thumbrow">
          {photos.map((src, n) => (
            <button key={src} type="button" aria-current={n === i} aria-label={`Show photo ${n + 1}`} onClick={() => setI(n)} style={{ position: "relative" }}>
              <Photo src={src} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
