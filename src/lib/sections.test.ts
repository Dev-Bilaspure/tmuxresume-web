import { describe, expect, it } from "vitest";
import { activeIndex } from "./sections";

describe("activeIndex", () => {
  it("picks the first section at the top of the page", () => {
    expect(activeIndex([0, 900, 1800], 900, false)).toBe(0);
  });

  it("picks the last section whose top is above the middle of the screen", () => {
    expect(activeIndex([-1200, -300, 400, 1300], 900, false)).toBe(2);
  });

  it("picks the last section once the page is scrolled to the bottom", () => {
    expect(activeIndex([-2000, -1100, 600], 900, true)).toBe(2);
  });
});
