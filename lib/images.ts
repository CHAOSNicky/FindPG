import "server-only";

const MAX_BYTES = 4 * 1024 * 1024;

/** Checks the file really is a JPEG, PNG or WebP by its first bytes. Returns the type and extension, or an error. */
export async function readImage(file: unknown): Promise<
  { ok: true; bytes: Uint8Array; type: string; ext: string } | { ok: false; error: string }
> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a photo first." };
  if (file.size > MAX_BYTES) return { ok: false, error: "That photo is too big. Try a smaller one." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const b = bytes;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ok: true, bytes, type: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ok: true, bytes, type: "image/png", ext: "png" };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50)
    return { ok: true, bytes, type: "image/webp", ext: "webp" };
  return { ok: false, error: "Only JPG, PNG or WebP photos can be added." };
}
