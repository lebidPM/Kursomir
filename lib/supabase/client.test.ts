import { describe, expect, it } from "vitest";
import { createSupabaseClient } from "@/lib/supabase/client";

describe("createSupabaseClient", () => {
  it("creates a client from a valid config", () => {
    const client = createSupabaseClient({
      ok: true,
      url: "https://abcd1234.supabase.co",
      publishableKey: "sb_publishable_test_key",
      projectRef: "abcd1234",
    });
    expect(typeof client.from).toBe("function");
  });

  it("throws a readable error when the config is missing", () => {
    expect(() =>
      createSupabaseClient({ ok: false, error: "Конфігурацію не задано" }),
    ).toThrow("Конфігурацію не задано");
  });
});
