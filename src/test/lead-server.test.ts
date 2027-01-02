import { afterEach, expect, it, vi } from "vitest";
import { saveLead } from "@/lib/lead.server";
const { insert } = vi.hoisted(() => ({ insert: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ from: () => ({ insert }) }) }));
vi.mock("@lovable.dev/email-js", () => ({ notifyOwner: vi.fn() }));
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });
it("sends explicit consent to the public insert policy", async () => {
  vi.stubEnv("SUPABASE_URL", "https://cloud.example.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "test-key");
  insert.mockResolvedValue({ error: null });
  await expect(saveLead({ nome: "Maria", whatsapp: "11900000000", nomeLoja: "Loja", oQueVende: "Produtos", postsPorSemana: 3, consentimento: true, trap: "" })).resolves.toMatchObject({ ok: true });
  expect(insert).toHaveBeenCalledWith(expect.objectContaining({ consentimento: true, nome: "Maria", posts_por_semana: 3 }));
});
