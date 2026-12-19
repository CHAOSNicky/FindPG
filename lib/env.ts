import "server-only";

function need(name: string, ...fallbacks: string[]): string {
  const v = [name, ...fallbacks].map((n) => process.env[n]).find((x) => x && x.trim());
  if (!v || !v.trim()) {
    throw new Error(
      `Missing environment variable ${name}. Add it in Vercel (Project > Settings > Environment Variables) or in .env.local, then redeploy. See README.md.`,
    );
  }
  return v.trim();
}

/** Accept the Project URL however it was pasted: with or without https://, a trailing slash or /rest/v1. */
function cleanUrl(raw: string): string {
  let u = raw.replace(/\s+/g, "").replace(/^["'`]+|["'`]+$/g, "");
  // A whole .env line pasted as the value, like NEXT_PUBLIC_SUPABASE_URL=https://...
  u = u.replace(/^[A-Z][A-Z0-9_]*=/, "").replace(/^["'`]+|["'`]+$/g, "");
  // Common paste mistakes: the dashboard link or the database connection string. Both name the project ref.
  const ref =
    u.match(/supabase\.com\/dashboard\/project\/([a-z0-9]{10,})/i)?.[1] ??
    u.match(/^postgres(?:ql)?:\/\/postgres\.([a-z0-9]{10,})[:@]/i)?.[1] ??
    u.match(/^postgres(?:ql)?:\/\/[^@]*@db\.([a-z0-9]{10,})\.supabase\.co/i)?.[1];
  if (ref) return `https://${ref.toLowerCase()}.supabase.co`;
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
  return u.replace(/\/+$/, "").replace(/\/(rest|auth|storage)\/v1$/i, "").replace(/\/+$/, "");
}

export const env = {
  supabaseUrl: () => {
    // Use the first of these that holds a usable address, so one bad entry doesn't hide a good one.
    const names = ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"];
    const tried = names.map((n) => process.env[n]?.trim()).filter((v): v is string => !!v).map(cleanUrl);
    const good = tried.find((u) => {
      try {
        const h = new URL(u).hostname;
        return h.includes(".") || h === "localhost";
      } catch {
        return false;
      }
    });
    return good ?? tried[0] ?? need("SUPABASE_URL");
  },
  serviceKey: () =>
    need("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY")
      .replace(/\s+/g, "")
      .replace(/^[A-Z][A-Z0-9_]*=/, "")
      .replace(/^["'`]+|["'`]+$/g, ""),
  sessionSecret: () => {
    const s = need("SESSION_SECRET");
    if (s.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters long.");
    return s;
  },
  /** Optional Cloudflare Turnstile keys for the review form's robot check. */
  turnstile: () => {
    const site = process.env.TURNSTILE_SITE_KEY?.trim() || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
    const secret = process.env.TURNSTILE_SECRET_KEY?.trim() || "";
    return site && secret ? { site, secret } : null;
  },
  adminPassword: () => {
    const s = need("ADMIN_PASSWORD");
    if (s.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters long.");
    return s;
  },
};
