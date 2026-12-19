import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkDatabaseHealth,
  getHealthReport,
  getRuntimeInfo,
} from "@/lib/health";
import type { SupabaseConfig } from "@/lib/supabase/config";

const KEY = "sb_publishable_test_key";
const CONFIG: SupabaseConfig = {
  ok: true,
  url: "https://abcd1234.supabase.co",
  publishableKey: KEY,
  projectRef: "abcd1234",
};

/** Clock that advances by `step` ms on each call. */
function fakeClock(step = 42) {
  let t = 1000;
  return () => {
    const v = t;
    t += step;
    return v;
  };
}

function mockFetch(impl: () => Promise<Response>) {
  return vi.fn<typeof fetch>(impl);
}

describe("checkDatabaseHealth", () => {
  it("returns ok with latency on HTTP 200 and sends the apikey header", async () => {
    const fetchImpl = mockFetch(async () =>
      Response.json({ name: "GoTrue" }, { status: 200 }),
    );
    const result = await checkDatabaseHealth(CONFIG, {
      fetchImpl,
      now: fakeClock(42),
    });

    expect(result).toEqual({ ok: true, latencyMs: 42 });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://abcd1234.supabase.co/auth/v1/health");
    expect(init?.headers).toEqual({ apikey: KEY });
    expect(init?.cache).toBe("no-store");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
  });

  it("returns the server message on HTTP 401", async () => {
    const fetchImpl = mockFetch(async () =>
      Response.json({ message: "Invalid API key" }, { status: 401 }),
    );
    const result = await checkDatabaseHealth(CONFIG, {
      fetchImpl,
      now: fakeClock(),
    });
    expect(result).toEqual({
      ok: false,
      latencyMs: 42,
      error: "HTTP 401: Invalid API key",
    });
  });

  it("falls back to the status text when the body is not JSON", async () => {
    const fetchImpl = mockFetch(
      async () =>
        new Response("<html>bad gateway</html>", {
          status: 502,
          statusText: "Bad Gateway",
        }),
    );
    const result = await checkDatabaseHealth(CONFIG, { fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("HTTP 502: Bad Gateway");
  });

  it("returns only the status when there is no message at all", async () => {
    const fetchImpl = mockFetch(async () =>
      Response.json({ other: 1 }, { status: 500 }),
    );
    const result = await checkDatabaseHealth(CONFIG, { fetchImpl });
    expect(result.error).toBe("HTTP 500");
  });

  it("never leaks the key and truncates long messages", async () => {
    const fetchImpl = mockFetch(async () =>
      Response.json(
        { message: `bad key ${KEY} ${"x".repeat(300)}` },
        { status: 401 },
      ),
    );
    const result = await checkDatabaseHealth(CONFIG, { fetchImpl });
    expect(result.error).not.toContain(KEY);
    expect(result.error).toContain("***");
    expect(result.error!.length).toBeLessThanOrEqual(121);
  });

  it("reports a timeout", async () => {
    const fetchImpl = mockFetch(async () => {
      throw new DOMException("The operation timed out.", "TimeoutError");
    });
    const result = await checkDatabaseHealth(CONFIG, { fetchImpl });
    expect(result.ok).toBe(false);
    expect(result.error).toBe("Таймаут 3 с");
  });

  it("aborts a hanging request after the timeout", async () => {
    const fetchImpl = vi.fn<typeof fetch>(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal!.reason),
          );
        }),
    );
    const result = await checkDatabaseHealth(CONFIG, {
      fetchImpl,
      timeoutMs: 20,
    });
    expect(result.error).toBe("Таймаут 0.02 с");
  });

  it("reports a network error without the stack trace", async () => {
    const fetchImpl = mockFetch(async () => {
      throw new TypeError("fetch failed");
    });
    const result = await checkDatabaseHealth(CONFIG, { fetchImpl });
    expect(result).toMatchObject({
      ok: false,
      error: "Мережева помилка: БД недоступна",
    });
  });

  it("handles a non-Error throw", async () => {
    const fetchImpl = mockFetch(async () => {
      throw "boom";
    });
    const result = await checkDatabaseHealth(CONFIG, { fetchImpl });
    expect(result.error).toBe("Мережева помилка: БД недоступна");
  });
});

describe("getRuntimeInfo", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses VERCEL_ENV and VERCEL_REGION when present", () => {
    expect(
      getRuntimeInfo({ VERCEL_ENV: "production", VERCEL_REGION: "dub1" }),
    ).toEqual({ environment: "production", region: "dub1" });
  });

  it("falls back to development without a region", () => {
    expect(getRuntimeInfo({})).toEqual({
      environment: "development",
      region: null,
    });
  });

  it("reads process.env by default", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_REGION", "");
    expect(getRuntimeInfo()).toEqual({ environment: "preview", region: null });
  });
});

describe("getHealthReport", () => {
  const runtime = { environment: "development", region: null };

  it("does not touch the network when config is missing", async () => {
    const fetchImpl = mockFetch(async () => Response.json({}));
    const report = await getHealthReport(
      { ok: false, error: "Конфігурацію не задано" },
      runtime,
      { fetchImpl },
    );
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(report).toEqual({
      environment: "development",
      region: null,
      configured: false,
      projectRef: null,
      db: { ok: false, latencyMs: 0, error: "Конфігурацію не задано" },
    });
  });

  it("includes projectRef and db status without the key", async () => {
    const fetchImpl = mockFetch(async () => Response.json({}));
    const report = await getHealthReport(CONFIG, runtime, {
      fetchImpl,
      now: fakeClock(7),
    });
    expect(report).toEqual({
      environment: "development",
      region: null,
      configured: true,
      projectRef: "abcd1234",
      db: { ok: true, latencyMs: 7 },
    });
    expect(JSON.stringify(report)).not.toContain(KEY);
  });

  it("uses environment defaults when called without arguments", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    const report = await getHealthReport();
    expect(report.configured).toBe(false);
    vi.unstubAllEnvs();
  });
});
