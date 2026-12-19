import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getProjectRef,
  getSupabaseConfig,
  readSupabaseEnv,
} from "@/lib/supabase/config";

const URL_OK = "https://abcd1234.supabase.co";
const KEY = "sb_publishable_test_key";

describe("getProjectRef", () => {
  it("returns the first label of the host", () => {
    expect(getProjectRef(URL_OK)).toBe("abcd1234");
  });

  it("returns null for an invalid URL", () => {
    expect(getProjectRef("not a url")).toBeNull();
  });

  it("returns null when the host is empty", () => {
    expect(getProjectRef("file:///tmp/x")).toBeNull();
  });
});

describe("getSupabaseConfig", () => {
  it("returns the config when both variables are set", () => {
    expect(
      getSupabaseConfig({ url: `${URL_OK}/`, publishableKey: KEY }),
    ).toEqual({
      ok: true,
      url: URL_OK,
      publishableKey: KEY,
      projectRef: "abcd1234",
    });
  });

  it("reports both missing variables", () => {
    const result = getSupabaseConfig({});
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Конфігурацію не задано");
      expect(result.error).toContain("NEXT_PUBLIC_SUPABASE_URL");
      expect(result.error).toContain("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
    }
  });

  it("reports a missing URL only", () => {
    const result = getSupabaseConfig({ url: "  ", publishableKey: KEY });
    expect(result).toEqual({
      ok: false,
      error: "Конфігурацію не задано: відсутні змінні NEXT_PUBLIC_SUPABASE_URL",
    });
  });

  it("reports a missing key only", () => {
    const result = getSupabaseConfig({ url: URL_OK });
    expect(result).toEqual({
      ok: false,
      error:
        "Конфігурацію не задано: відсутні змінні NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    });
  });

  it("rejects an unparsable URL", () => {
    expect(getSupabaseConfig({ url: "abc", publishableKey: KEY })).toEqual({
      ok: false,
      error: "Некоректний NEXT_PUBLIC_SUPABASE_URL",
    });
  });

  it("rejects a non-http(s) URL", () => {
    const result = getSupabaseConfig({
      url: "ftp://abcd.supabase.co",
      publishableKey: KEY,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("http(s)");
  });

  it("never includes the key in an error", () => {
    const result = getSupabaseConfig({ url: "abc", publishableKey: KEY });
    expect(JSON.stringify(result)).not.toContain(KEY);
  });
});

describe("readSupabaseEnv", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads both public variables from process.env", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", URL_OK);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", KEY);
    expect(readSupabaseEnv()).toEqual({ url: URL_OK, publishableKey: KEY });
    expect(getSupabaseConfig().ok).toBe(true);
  });
});
