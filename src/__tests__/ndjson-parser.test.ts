import { describe, it, expect } from "vitest";
import { parseNdjson } from "@/lib/ndjson-parser";

describe("parseNdjson", () => {
  it("parses multiple JSON lines", () => {
    const input = '{"a":1}\n{"a":2}\n{"a":3}';
    const result = parseNdjson<{ a: number }>(input);
    expect(result).toHaveLength(3);
    expect(result[0].a).toBe(1);
    expect(result[2].a).toBe(3);
  });

  it("handles trailing newline", () => {
    const input = '{"x":"hello"}\n{"x":"world"}\n';
    const result = parseNdjson<{ x: string }>(input);
    expect(result).toHaveLength(2);
    expect(result[1].x).toBe("world");
  });

  it("handles empty input", () => {
    expect(parseNdjson("")).toHaveLength(0);
    expect(parseNdjson("\n\n")).toHaveLength(0);
  });

  it("handles single line", () => {
    const result = parseNdjson<{ id: number }>('{"id":42}');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(42);
  });
});
