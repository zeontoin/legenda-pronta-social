import { z } from "zod";

// Valor provisório: informe o número real, somente com DDD e país, antes de publicar.
export const BUSINESS_WHATSAPP_NUMBER = "";

export const leadSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome.").max(120),
  whatsapp: z.string().trim().min(8, "Informe um WhatsApp válido.").max(30).regex(/^[0-9+()\s-]+$/, "Use apenas números e os sinais de telefone."),
  nomeLoja: z.string().trim().min(2, "Informe o nome da loja.").max(160),
  oQueVende: z.string().trim().min(2, "Conte o que você vende.").max(1000),
  postsPorSemana: z.coerce.number().int().min(1, "Informe pelo menos um post por semana.").max(100, "Informe no máximo 100 posts por semana."),
  consentimento: z.boolean().refine(value => value, "Confirme o uso dos dados para continuar."),
  trap: z.string().max(200).optional().default(""),
});

export type LeadInput = z.infer<typeof leadSchema>;
export type LeadFormValues = Omit<LeadInput, "trap">;

export const defaultLeadValues: LeadFormValues = {
  nome: "",
  whatsapp: "",
  nomeLoja: "",
  oQueVende: "",
  postsPorSemana: 3,
  consentimento: false,
};

export function buildWhatsAppUrl(values: LeadFormValues): string | null {
  const number = BUSINESS_WHATSAPP_NUMBER.replace(/\D/g, "");
  if (!number) return null;
  const message = [
    "Olá! Quero usar o Legenda Pronta no meu negócio.",
    "",
    `Nome: ${values.nome}`,
    `WhatsApp: ${values.whatsapp}`,
    `Nome da loja: ${values.nomeLoja}`,
    `O que vende: ${values.oQueVende}`,
    `Posts por semana: ${values.postsPorSemana}`,
  ].join("\n");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
