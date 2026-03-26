import { describe, it, expect } from "vitest";
import { cache } from "@/lib/cache";

describe("MemoryCache", () => {
  it("stores and retrieves values", () => {
    cache.set("test-key", { value: 42 }, 60);
    expect(cache.get("test-key")).toEqual({ value: 42 });
  });

  it("returns null for missing keys", () => {
    expect(cache.get("nonexistent")).toBeNull();
  });

  it("expires entries after TTL", async () => {
    cache.set("expire-key", "hello", 0.01); // 10ms TTL
    await new Promise((r) => setTimeout(r, 50));
    expect(cache.get("expire-key")).toBeNull();
  });

  it("deletes entries", () => {
    cache.set("del-key", "data", 60);
    expect(cache.delete("del-key")).toBe(true);
    expect(cache.get("del-key")).toBeNull();
  });

  it("clears all entries", () => {
    cache.set("a", 1, 60);
    cache.set("b", 2, 60);
    cache.clear();
    expect(cache.stats().entries).toBe(0);
  });

  it("reports stats correctly", () => {
    cache.clear();
    cache.set("stat1", "x", 60);
    cache.set("stat2", "y", 60);
    const stats = cache.stats();
    expect(stats.entries).toBe(2);
    expect(stats.keys).toContain("stat1");
    expect(stats.keys).toContain("stat2");
  });
});
