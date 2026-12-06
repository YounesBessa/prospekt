import { describe, expect, it } from "vitest";
import { formatMoney, initials, timeAgo } from "../format";

describe("format helpers", () => {
  it("formats cents as euros", () => {
    expect(formatMoney(123450)).toBe("€1,234.50");
  });

  it("describes relative dates", () => {
    const now = new Date("2026-03-10T12:00:00Z");
    expect(timeAgo("2026-03-07T12:00:00Z", now)).toBe("3 days ago");
    expect(timeAgo("2026-03-10T11:59:50Z", now)).toBe("just now");
    expect(timeAgo("2026-03-10T10:00:00Z", now)).toBe("2 hours ago");
  });

  it("builds initials", () => {
    expect(initials("Atelier Lumen")).toBe("AL");
    expect(initials("camille")).toBe("C");
  });
});
