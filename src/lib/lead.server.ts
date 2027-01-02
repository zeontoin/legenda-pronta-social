import { createClient } from "@supabase/supabase-js";
import { notifyOwner } from "@lovable.dev/email-js";
import type { Database } from "@/integrations/supabase/types";
import type { LeadInput } from "./business";

export type LeadResult = { ok: true; id: string } | { ok: false; error: string };

export async function saveLead(input: LeadInput): Promise<LeadResult> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return { ok: false, error: "O cadastro ainda não está disponível. Tente novamente em instantes." };

  const supabase = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (request, init) => {
        const headers = new Headers(request instanceof Request ? request.headers : undefined);
        if (init?.headers) new Headers(init.headers).forEach((value, name) => headers.set(name, value));
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(request, { ...init, headers });
      },
    },
  });

  const id = crypto.randomUUID();
  const { error } = await supabase.from("leads").insert({
    id,
    nome: input.nome,
    whatsapp: input.whatsapp,
    nome_loja: input.nomeLoja,
    o_que_vende: input.oQueVende,
    posts_por_semana: input.postsPorSemana,
    consentimento: input.consentimento,
  });

  if (error) return { ok: false, error: "Não foi possível salvar seu cadastro. Confira os dados e tente novamente." };

  if (!input.trap) {
    await notifyOwner(
      {
        subject: "Novo lead no Legenda Pronta",
        text: [
          "Um novo lead foi cadastrado no Legenda Pronta.",
          "",
          `Nome: ${input.nome}`,
          `WhatsApp: ${input.whatsapp}`,
          `Loja: ${input.nomeLoja}`,
          `O que vende: ${input.oQueVende}`,
          `Posts por semana: ${input.postsPorSemana}`,
          `ID do lead: ${id}`,
        ].join("\n"),
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `lead-${id}` },
    );
  }

  return { ok: true, id };
}
