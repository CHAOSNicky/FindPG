import "server-only";

/** Turns a setup error into a short hint that is safe to show (no keys or URLs). */
export function setupHint(err: unknown): string {
  const raw = err && typeof err === "object" ? (err as { message?: string; code?: string; hint?: string }) : {};
  const msg = `${raw.message ?? String(err)} ${raw.code ?? ""}`;
  const missing = msg.match(/Missing environment variable (\w+)/);
  if (missing) return `The ${missing[1]} environment variable is missing in Vercel. Add it, then redeploy.`;
  if (/must be at least/i.test(msg)) return msg.trim();
  if (/invalid api key|no api key|jwt|unauthorized|401/i.test(msg))
    return "Supabase did not accept the key. Check SUPABASE_SERVICE_ROLE_KEY is the secret key from the same project as SUPABASE_URL, then redeploy.";
  if (/invalid supabaseurl|fetch failed|enotfound|getaddrinfo|econnrefused|invalid url|failed to parse url/i.test(msg))
    return "The site couldn't reach Supabase. Check SUPABASE_URL is the Project URL (like https://abcd.supabase.co), then redeploy.";
  if (/does not exist|42P01|PGRST205|schema cache/i.test(msg))
    return "The FindPG tables were not found. Run supabase/schema.sql in the Supabase SQL Editor.";
  if (/permission denied|42501/i.test(msg))
    return "Supabase refused access to the tables. Run supabase/schema.sql again in the SQL Editor.";
  return "Something in the setup is not right. The Vercel runtime log shows the full error.";
}
