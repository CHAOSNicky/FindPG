import "server-only";

function need(name: string): string {
  const v = process.env[name];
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
  supabaseUrl: () => cleanUrl(need("SUPABASE_URL")),
  serviceKey: () => need("SUPABASE_SERVICE_ROLE_KEY").replace(/^["']|["']$/g, "").trim(),
  sessionSecret: () => {
    const s = need("SESSION_SECRET");
    if (s.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters long.");
    return s;
  },
  adminPassword: () => {
    const s = need("ADMIN_PASSWORD");
    if (s.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters long.");
    return s;
  },
};
