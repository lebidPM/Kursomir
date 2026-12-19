import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseConfig, type SupabaseConfigResult } from "./config";

/**
 * Creates a supabase-js client using the publishable key.
 * Throws only when called without a valid configuration (never at import).
 */
export function createSupabaseClient(
  config: SupabaseConfigResult = getSupabaseConfig(),
): SupabaseClient {
  if (!config.ok) {
    throw new Error(config.error);
  }
  return createClient(config.url, config.publishableKey, {
    auth: { persistSession: false },
  });
}
