import { createBrowserClient } from "@supabase/ssr";
import { supabaseEnv } from "./env";

/** Browser-side Supabase client (uses the public anon key). */
export function createClient() {
  const { url, anonKey } = supabaseEnv();
  return createBrowserClient(url, anonKey);
}
