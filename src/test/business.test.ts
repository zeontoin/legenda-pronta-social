import { describe, expect, it, vi } from "vitest";
import { leadSchema } from "@/lib/business";
import { adminSaveSchema } from "@/lib/admin";
import { assertAdmin } from "@/lib/admin.server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
const lead = { nome: "Maria", whatsapp: "11900000000", nomeLoja: "Loja Teste", oQueVende: "Produtos", postsPorSemana: 3, consentimento: true };
describe("business rules", () => {
  it("requires consent before a lead submission", () => { expect(leadSchema.safeParse(lead).success).toBe(true); expect(leadSchema.safeParse({ ...lead, consentimento: false }).success).toBe(false); });
  it("validates contact fields and whole positive weekly posting needs", () => { for (const changes of [{ postsPorSemana: 0 }, { postsPorSemana: 1.5 }, { whatsapp: "abc" }, { nome: " " }, { nome: "a".repeat(121) }, { whatsapp: "1".repeat(31) }, { nomeLoja: "a".repeat(161) }, { oQueVende: "a".repeat(1001) }]) expect(leadSchema.safeParse({ ...lead, ...changes }).success).toBe(false); });
  it("requires a client for a delivery but allows an unlinked reminder", () => { expect(adminSaveSchema.safeParse({ section: "deliveries", values: { id: null, clientId: "", titulo: "Post", descricao: "", data: "2026-12-29", status: "pendente" } }).success).toBe(false); expect(adminSaveSchema.safeParse({ section: "reminders", values: { id: null, clientId: null, titulo: "Ligar", nota: "", data: "2026-12-29T12:00:00Z", concluido: false } }).success).toBe(true); });
  it("denies admin actions unless the authenticated role lookup is true", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    const client = { rpc } as unknown as SupabaseClient<Database>;
    await expect(assertAdmin(client, "user-id")).rejects.toThrow("Acesso restrito");
    rpc.mockResolvedValue({ data: true, error: null });
    await expect(assertAdmin(client, "user-id")).resolves.toBeUndefined();
    expect(rpc).toHaveBeenCalledWith("has_role", { _user_id: "user-id", _role: "admin" });
    rpc.mockResolvedValue({ data: true, error: new Error("failed") });
    await expect(assertAdmin(client, "user-id")).rejects.toThrow("Acesso restrito");
  });
});
