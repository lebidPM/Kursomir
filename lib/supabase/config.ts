/**
 * Supabase configuration read from public environment variables.
 *
 * Nothing is evaluated at import time and nothing throws: when the variables
 * are missing (e.g. in CI) callers receive `{ ok: false, error }` instead.
 * Only the publishable key is used here.
 */

export const SUPABASE_URL_VAR = "NEXT_PUBLIC_SUPABASE_URL";
export const SUPABASE_KEY_VAR = "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY";

export interface SupabaseEnv {
  url?: string;
  publishableKey?: string;
}

export interface SupabaseConfig {
  ok: true;
  url: string;
  publishableKey: string;
  projectRef: string;
}

export interface SupabaseConfigError {
  ok: false;
  error: string;
}

export type SupabaseConfigResult = SupabaseConfig | SupabaseConfigError;

/**
 * Reads env explicitly by name so Next.js can inline NEXT_PUBLIC_* values.
 */
export function readSupabaseEnv(): SupabaseEnv {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  };
}

/**
 * Returns the project ref: the first label of the URL host,
 * e.g. "abcd1234" for "https://abcd1234.supabase.co". Null if the URL is invalid.
 */
export function getProjectRef(url: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const ref = parsed.hostname.split(".")[0];
  return ref ? ref : null;
}

export function getSupabaseConfig(
  env: SupabaseEnv = readSupabaseEnv(),
): SupabaseConfigResult {
  const url = env.url?.trim();
  const publishableKey = env.publishableKey?.trim();

  const missing: string[] = [];
  if (!url) missing.push(SUPABASE_URL_VAR);
  if (!publishableKey) missing.push(SUPABASE_KEY_VAR);
  if (!url || !publishableKey) {
    return {
      ok: false,
      error: `Конфігурацію не задано: відсутні змінні ${missing.join(", ")}`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, error: `Некоректний ${SUPABASE_URL_VAR}` };
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return {
      ok: false,
      error: `Некоректний ${SUPABASE_URL_VAR}: потрібен http(s)`,
    };
  }

  const projectRef = getProjectRef(url);
  if (!projectRef) {
    return { ok: false, error: `Некоректний ${SUPABASE_URL_VAR}` };
  }

  return {
    ok: true,
    // Drop any trailing slash so paths can be appended safely.
    url: parsed.origin,
    publishableKey,
    projectRef,
  };
}
