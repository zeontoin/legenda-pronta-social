import { describe, expect, it } from "vitest";
import { defaultFields, restoreFields } from "@/lib/content";

describe("browser-local form", () => {
  it("restores all saved fields", () => {
    const saved = { niche: "Moda", audience: "Mulheres", tone: "acolhedor", goal: "engajar", product: "Vestido", price: "89,90", format: "reels" };
    expect(restoreFields(JSON.stringify(saved))).toEqual(saved);
  });
  it("safely handles invalid saved data", () => {
    expect(restoreFields("invalid")).toEqual(defaultFields);
    expect(restoreFields('{"tone":"invalid","product":42}')).toEqual(defaultFields);
  });
});
