import Image from "next/image";

/**
 * A PG photo. Photos in Supabase Storage go through Vercel's image resizer, which serves
 * WebP or AVIF at the size the screen needs. Any other address is shown as it is.
 */
export default function Photo({ src, alt, sizes, priority = false, className, style }: {
  src: string; alt: string; sizes: string; priority?: boolean; className?: string; style?: React.CSSProperties;
}) {
  let resizable = false;
  try { const u = new URL(src); resizable = u.protocol === "https:" && u.hostname.endsWith(".supabase.co"); } catch { /* relative or bad address */ }
  const fill: React.CSSProperties = { objectFit: "cover", ...style };
  if (resizable) return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} style={fill} />;
  return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} className={className}
    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...fill }} />;
}
