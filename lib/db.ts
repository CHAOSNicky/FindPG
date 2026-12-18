import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

export const BUCKET = "findpg";

let client: SupabaseClient | null = null;

/** Server-only Supabase client with the service_role key. Never import this from a client component. */
export function db(): SupabaseClient {
  if (!client) {
    client = createClient(env.supabaseUrl(), env.serviceKey(), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

/** Public URL of a file in the storage bucket. */
export function publicUrl(path: string): string {
  return `${env.supabaseUrl()}/storage/v1/object/public/${BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
