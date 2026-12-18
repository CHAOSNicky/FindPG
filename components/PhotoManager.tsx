"use client";

import { useActionState, useRef, useState, startTransition } from "react";
import { uploadPhoto, removePhoto, makeCover } from "@/app/owner/actions";
import { MAX_PHOTOS } from "@/lib/constants";
import ConfirmButton from "./ConfirmButton";
import Submit from "./Submit";

/** Shrinks a photo in the browser to at most 1600 px wide, as JPEG, so uploads are quick on mobile data. */
async function shrink(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res) => canvas.toBlob((b) => res(b ?? file), "image/jpeg", 0.82));
}

export default function PhotoManager({ pgId, photos }: { pgId: string; photos: { path: string; url: string }[] }) {
  const [state, dispatch, pending] = useActionState(uploadPhoto, undefined);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const left = MAX_PHOTOS - photos.length;

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, left);
    e.target.value = "";
    if (!files.length) return;
    setBusy(true);
    for (const f of files) {
      const blob = await shrink(f);
      const fd = new FormData();
      fd.set("id", pgId);
      fd.set("photo", new File([blob], "photo.jpg", { type: blob.type || "image/jpeg" }));
      startTransition(() => dispatch(fd)); // React runs these one after another
    }
    setBusy(false);
  }

  return (
    <div className="stack">
      <div className="row between">
        <p className="small muted">{photos.length} of {MAX_PHOTOS} photos. The first one is the cover photo.</p>
        {left > 0 && (
          <>
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={onPick} />
            <button type="button" className="btn amber" disabled={busy || pending} onClick={() => input.current?.click()}>
              {busy || pending ? "Uploading…" : "+ Add photos"}
            </button>
          </>
        )}
      </div>
      {state?.error && <p className="msg err" role="alert">{state.error}</p>}
      {photos.length ? (
        <div className="photos">
          {photos.map((p, i) => (
            <div key={p.path} className="photo">
              <img src={p.url} alt={`Photo ${i + 1}`} />
              <div className="row between">
                {i === 0 ? <span className="badge ok">Cover</span> : (
                  <form action={makeCover}>
                    <input type="hidden" name="id" value={pgId} /><input type="hidden" name="path" value={p.path} />
                    <Submit className="btn small" pendingText="…">Make cover</Submit>
                  </form>
                )}
                <form action={removePhoto}>
                  <input type="hidden" name="id" value={pgId} /><input type="hidden" name="path" value={p.path} />
                  <ConfirmButton message="Remove this photo?">Remove</ConfirmButton>
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="msg warn">No photos yet. PGs with photos get many more calls: add your rooms, bathroom and entrance.</p>
      )}
    </div>
  );
}
