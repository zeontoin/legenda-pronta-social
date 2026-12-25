import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultFields } from "@/lib/content";
import { buildGenerationInput, generationSchema, readOutput } from "@/lib/generation";
import { requestContent } from "@/lib/generation.server";

afterEach(() => vi.unstubAllGlobals());
const input = buildGenerationInput({ ...defaultFields, product: "Bolo", niche: "Confeitaria", audience: "Famílias" });
const webhookUrl = "https://n8n.example.test/webhook/teste";
describe("n8n generation", () => {
  it("maps fields to the exact webhook JSON and format labels", () => {
    expect(input).toEqual({ tema: "Bolo", formato: "Legenda", perfil: { nicho: "Confeitaria", publico: "Famílias", tom: "direto", objetivo: "vender" } });
    expect(buildGenerationInput({ ...defaultFields, product: "Bolo", price: "25,00", format: "reels" })).toMatchObject({ tema: "Bolo — Preço: R$ 25,00", formato: "Roteiro de Reels" });
  });
  it("rejects invalid format or empty theme before calling n8n", () => {
    expect(generationSchema.safeParse({ ...input, formato: "invalid" }).success).toBe(false);
    expect(generationSchema.safeParse({ ...input, tema: " " }).success).toBe(false);
  });
  it("accepts nonempty Markdown output only", () => {
    expect(readOutput({ output: "# Meu post\n**Olá**" })).toBe("# Meu post\n**Olá**");
    for (const value of [null, {}, { output: " " }, { output: 42 }]) expect(readOutput(value)).toBeNull();
  });
  it("sends a server POST to the configured webhook with JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ output: "# Meu post" })));
    vi.stubGlobal("fetch", fetchMock);
    expect(await requestContent(input, webhookUrl, "test-only-placeholder")).toEqual({ output: "# Meu post", error: null });
    const [url, options] = fetchMock.mock.calls[0] ?? [];
    expect(String(url)).toBe(webhookUrl);
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(input);
    expect(Object.keys(options.headers)).toContain("X-API-KEY");
    expect(options.redirect).toBe("error");
  });
  it("does not call n8n without the webhook address secret", async () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    expect((await requestContent(input, undefined, "test-only-placeholder")).error).toContain("N8N_WEBHOOK_URL");
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("does not call n8n without the key secret", async () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    expect((await requestContent(input, webhookUrl, undefined)).error).toContain("N8N_API_KEY");
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejects a webhook address that is not a usable http(s) URL", async () => {
    const fetchMock = vi.fn(); vi.stubGlobal("fetch", fetchMock);
    expect((await requestContent(input, "sem endereço", "test-only-placeholder")).error).toContain("N8N_WEBHOOK_URL");
    expect((await requestContent(input, "ftp://n8n.example.test/webhook", "test-only-placeholder")).error).toContain("https://");
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("handles authentication failures without exposing response bodies", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("private response", { status: 401 })));
    const result = await requestContent(input, webhookUrl, "test-only-placeholder");
    expect(result.output).toBeNull(); expect(result.error).toContain("recusou a chave");
    expect(result.error).not.toContain("private response");
  });
  it("handles missing output and invalid JSON", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{}")));
    expect((await requestContent(input, webhookUrl, "test-only-placeholder")).error).toContain("campo output");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not json")));
    expect((await requestContent(input, webhookUrl, "test-only-placeholder")).error).toContain("JSON válido");
  });
  it("handles timeout and connection failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("timeout", "TimeoutError")));
    expect((await requestContent(input, webhookUrl, "test-only-placeholder")).error).toContain("demorou demais");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    expect((await requestContent(input, webhookUrl, "test-only-placeholder")).error).toContain("conectar ao n8n");
  });
});
