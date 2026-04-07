import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { logger } from "./logger";

let supabaseClient: SupabaseClient | null = null;
let supabaseAdminClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_ANON_KEY"];
    if (!url || !key) {
      throw new Error("SUPABASE_URL and SUPABASE_ANON_KEY environment variables are required");
    }
    supabaseClient = createClient(url, key);
  }
  return supabaseClient;
}

export function getSupabaseAdminClient(): SupabaseClient {
  if (!supabaseAdminClient) {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
    if (!url || !key) {
      throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables are required");
    }
    supabaseAdminClient = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAdminClient;
}

export function isSupabaseConfigured(): boolean {
  return !!(
    process.env["SUPABASE_URL"] &&
    process.env["SUPABASE_ANON_KEY"] &&
    process.env["SUPABASE_SERVICE_ROLE_KEY"]
  );
}

if (!isSupabaseConfigured()) {
  logger.warn("Supabase credentials not configured — auth features will be unavailable");
}
