import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { isAdminRole, type AdminSaveInput, type Section } from "./admin";

export async function assertAdmin(client: SupabaseClient<Database>, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !isAdminRole(data)) throw new Error("Acesso restrito ao administrador.");
}
export async function listRecords(client: SupabaseClient<Database>, section: Section, page: number) {
  const size = 20;
  const start = (page - 1) * size;
  const rows = [];
  let count = 0;
  while (rows.length < size) {
    const { data, error, count: total } = await client.from(section).select("*", { count: "exact" }).order("created_at", { ascending: false }).order("id", { ascending: false }).range(start + rows.length, start + size - 1);
    if (error) throw new Error("Não foi possível carregar os registros.");
    count = total ?? 0;
    if (!data?.length) break;
    rows.push(...data);
    if (start + rows.length >= count) break;
  }
  return { rows, count };
}
export async function saveRecord(client: SupabaseClient<Database>, input: AdminSaveInput) {
  const updated_at = new Date().toISOString();
  if (input.section === "leads" || input.section === "clients") {
    const v = input.values;
    const fields = { nome: v.nome, whatsapp: v.whatsapp, nome_loja: v.nomeLoja, o_que_vende: v.oQueVende, posts_por_semana: v.postsPorSemana, updated_at };
    const result = input.section === "leads" ? await client.from("leads").update(fields).eq("id", v.id!).select("id").single()
      : v.id ? await client.from("clients").update({ ...fields, status: v.status }).eq("id", v.id).select("id").single()
      : await client.from("clients").insert({ ...fields, status: v.status }).select("id").single();
    if (result.error) throw new Error("Não foi possível salvar o registro.");
  } else if (input.section === "deliveries") {
    const v = input.values;
    const fields = { client_id: v.clientId, titulo: v.titulo, descricao: v.descricao, data_entrega: v.data, status: v.status, updated_at };
    const result = v.id ? await client.from("deliveries").update(fields).eq("id", v.id).select("id").single() : await client.from("deliveries").insert(fields).select("id").single();
    if (result.error) throw new Error("Não foi possível salvar a entrega.");
  } else {
    const v = input.values;
    const fields = { client_id: v.clientId, titulo: v.titulo, nota: v.nota, data_lembrete: v.data, concluido: v.concluido, updated_at };
    const result = v.id ? await client.from("reminders").update(fields).eq("id", v.id).select("id").single() : await client.from("reminders").insert(fields).select("id").single();
    if (result.error) throw new Error("Não foi possível salvar o lembrete.");
  }
  return { ok: true };
}
