import { z } from "zod";
import { leadSchema } from "./business";
import type { Tables } from "@/integrations/supabase/types";

export const sections = ["leads", "clients", "deliveries", "reminders"] as const;
export type Section = typeof sections[number];
export const sectionLabels: Record<Section, string> = { leads: "Leads", clients: "Clientes", deliveries: "Entregas", reminders: "Lembretes" };
export const listSchema = z.object({ section: z.enum(sections), page: z.number().int().min(1).max(10000) });
const contactSchema = leadSchema.omit({ consentimento: true, trap: true }).extend({ id: z.string().uuid().nullable(), status: z.enum(["novo", "ativo", "pausado"]).default("novo") });
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.").refine(value => !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value, "Informe uma data válida.");
export const adminSaveSchema = z.discriminatedUnion("section", [
  z.object({ section: z.literal("leads"), values: contactSchema.extend({ id: z.string().uuid() }) }),
  z.object({ section: z.literal("clients"), values: contactSchema }),
  z.object({ section: z.literal("deliveries"), values: z.object({ id: z.string().uuid().nullable(), clientId: z.string().uuid("Escolha um cliente."), titulo: z.string().trim().min(2).max(200), descricao: z.string().trim().max(4000), data: dateSchema, status: z.enum(["pendente", "em_producao", "entregue"]) }) }),
  z.object({ section: z.literal("reminders"), values: z.object({ id: z.string().uuid().nullable(), clientId: z.string().uuid().nullable(), titulo: z.string().trim().min(2).max(200), nota: z.string().trim().max(4000), data: z.string().datetime({ offset: true }), concluido: z.boolean() }) }),
]);
export type AdminSaveInput = z.infer<typeof adminSaveSchema>;
export type AdminRecord = Tables<"leads"> | Tables<"clients"> | Tables<"deliveries"> | Tables<"reminders">;
export function isAdminRole(value: unknown): value is true { return value === true; }
