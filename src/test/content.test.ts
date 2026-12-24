import { describe, expect, it } from "vitest";
import { defaultFields, restoreFields, sampleContent, sampleCaption, getSampleResult, getFullSampleContent } from "@/lib/content";

describe("browser-local form", () => {
  it("restores all saved fields", () => {
    const saved = { niche: "Moda", audience: "Mulheres", tone: "acolhedor", goal: "engajar", product: "Vestido", price: "89,90", format: "reels" };
    expect(restoreFields(JSON.stringify(saved))).toEqual(saved);
  });
  it("safely handles invalid saved data", () => {
    expect(restoreFields("invalid")).toEqual(defaultFields);
    expect(restoreFields('{"tone":"invalid","product":42}')).toEqual(defaultFields);
  });
  it("uses the fixed sample, without substituting field values", () => {
    expect(sampleContent).toContain("Nosso vestido midi floral");
    expect(sampleContent).toContain("R$ 129,90");
  });
  it("shows caption text without scene directions for legenda", () => {
    const result = getSampleResult("legenda");
    expect(result.format).toBe("Legenda");
    expect(result.blocks).toEqual([{ title: "Texto da legenda", text: expect.stringContaining("Nosso vestido midi floral"), visual: null }]);
  });
  it("shows three ordered scenes with visual directions for Reels", () => {
    const result = getSampleResult("reels");
    expect(result.format).toBe("Roteiro de Reels");
    expect(result.blocks.map(block => block.title)).toEqual(["Cena 1", "Cena 2", "Cena 3"]);
    for (const block of result.blocks) expect(block.visual).toEqual(expect.any(String));
  });
  it("copies the entire selected format with every section", () => {
    const all = getFullSampleContent("reels");
    for (const section of ["Título:", "Formato: Roteiro de Reels", "Gancho\n", "Cena 1\n", "Cena 2\n", "Cena 3\n", "Direção visual:", "Legenda\n", "Chamada para ação\n", "Hashtags\n"]) expect(all).toContain(section);
    expect(getFullSampleContent("legenda")).not.toContain("Cena 1");
  });
  it("keeps caption and hashtags separate for their copy buttons", () => {
    const result = getSampleResult("legenda");
    expect(result.caption).toBe(sampleCaption);
    expect(result.caption).not.toContain("#");
    expect(result.hashtags).toBe("#ModaFeminina #LookDoDia #FeitoParaVocê");
    expect(sampleContent).toBe(`${result.caption}\n\n${result.hashtags}`);
  });
});
