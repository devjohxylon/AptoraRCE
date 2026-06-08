import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config, hasSupabase } from "./config";

let client: SupabaseClient | null = null;

/** Service-role Supabase client for the bot (bypasses RLS — server-side only). */
export function db(): SupabaseClient | null {
  if (!hasSupabase) return null;
  if (!client) {
    client = createClient(config.supabaseUrl!, config.supabaseServiceKey!, {
      auth: { persistSession: false },
    });
  }
  return client;
}
