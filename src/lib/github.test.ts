import { describe, expect, it } from "vitest";
import { formatCount } from "./github";

describe("formatCount", () => {
  it.each([
    [0, "0"],
    [999, "999"],
    [1000, "1k"],
    [1240, "1.2k"],
    [9960, "10k"],
    [13178, "13k"],
  ])("shows %i as %s", (n, want) => {
    expect(formatCount(n)).toBe(want);
  });
});
