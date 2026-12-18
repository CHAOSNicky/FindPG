"use client";
import { useState } from "react";

export default function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!photos.length) return <div className="card empty" style={{ aspectRatio: "16/9", display: "grid", placeItems: "center" }}>No photos yet</div>;
  return (
    <div>
      <div style={{ aspectRatio: "4 / 3", borderRadius: 16, overflow: "hidden", background: "var(--soft)" }}>
        <img src={photos[i]} alt={`${name}, photo ${i + 1} of ${photos.length}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {photos.length > 1 && (
        <div className="thumbrow">
          {photos.map((src, n) => (
            <button key={src} type="button" aria-current={n === i} aria-label={`Show photo ${n + 1}`} onClick={() => setI(n)}>
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
