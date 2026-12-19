import {
  getSupabaseConfig,
  type SupabaseConfigResult,
} from "./supabase/config";

export const HEALTH_TIMEOUT_MS = 3000;
const MAX_ERROR_LENGTH = 120;

export interface DbHealth {
  ok: boolean;
  latencyMs: number;
  error?: string;
}

export interface RuntimeInfo {
  environment: string;
  region: string | null;
}

export interface HealthReport extends RuntimeInfo {
  configured: boolean;
  projectRef: string | null;
  db: DbHealth;
}

export interface HealthCheckOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: () => number;
}

/** Removes the key from any text and keeps the message short. */
function sanitize(text: string, secret: string): string {
  const cleaned = secret ? text.split(secret).join("***") : text;
  return cleaned.length > MAX_ERROR_LENGTH
    ? `${cleaned.slice(0, MAX_ERROR_LENGTH)}…`
    : cleaned;
}

async function readErrorMessage(res: Response): Promise<string | null> {
  try {
    const body: unknown = await res.json();
    if (
      body &&
      typeof body === "object" &&
      "message" in body &&
      typeof body.message === "string"
    ) {
      return body.message;
    }
  } catch {
    // Body is not JSON: fall back to the status text.
  }
  return null;
}

/**
 * Checks that the Supabase project answers: GET {url}/auth/v1/health
 * with the publishable key in the `apikey` header.
 */
export async function checkDatabaseHealth(
  config: { url: string; publishableKey: string },
  {
    fetchImpl = fetch,
    timeoutMs = HEALTH_TIMEOUT_MS,
    now = () => performance.now(),
  }: HealthCheckOptions = {},
): Promise<DbHealth> {
  const started = now();
  const elapsed = () => Math.round(now() - started);

  try {
    const res = await fetchImpl(`${config.url}/auth/v1/health`, {
      method: "GET",
      headers: { apikey: config.publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    const latencyMs = elapsed();
    if (res.ok) {
      return { ok: true, latencyMs };
    }
    const message = (await readErrorMessage(res)) ?? res.statusText;
    const error = message
      ? `HTTP ${res.status}: ${message}`
      : `HTTP ${res.status}`;
    return {
      ok: false,
      latencyMs,
      error: sanitize(error, config.publishableKey),
    };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    const error =
      name === "TimeoutError" || name === "AbortError"
        ? `Таймаут ${timeoutMs / 1000} с`
        : "Мережева помилка: БД недоступна";
    return { ok: false, latencyMs: elapsed(), error };
  }
}

export function getRuntimeInfo(
  env: { VERCEL_ENV?: string; VERCEL_REGION?: string } = {
    VERCEL_ENV: process.env.VERCEL_ENV,
    VERCEL_REGION: process.env.VERCEL_REGION,
  },
): RuntimeInfo {
  return {
    environment: env.VERCEL_ENV || "development",
    region: env.VERCEL_REGION || null,
  };
}

/** Full report for the /health page and /api/health route. Never contains the key. */
export async function getHealthReport(
  config: SupabaseConfigResult = getSupabaseConfig(),
  runtime: RuntimeInfo = getRuntimeInfo(),
  options?: HealthCheckOptions,
): Promise<HealthReport> {
  if (!config.ok) {
    return {
      ...runtime,
      configured: false,
      projectRef: null,
      db: { ok: false, latencyMs: 0, error: config.error },
    };
  }
  return {
    ...runtime,
    configured: true,
    projectRef: config.projectRef,
    db: await checkDatabaseHealth(config, options),
  };
}
