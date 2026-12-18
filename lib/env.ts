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

export const env = {
  supabaseUrl: () => need("SUPABASE_URL").replace(/\/+$/, ""),
  serviceKey: () => need("SUPABASE_SERVICE_ROLE_KEY"),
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
