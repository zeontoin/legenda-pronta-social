import { z } from "zod";
import type { Fields } from "./content";

export const generationSchema = z.object({
  tema: z.string().trim().min(1, "Informe o tema ou produto.").max(2000),
  formato: z.enum(["Legenda", "Roteiro de Reels"]),
  perfil: z.object({
    nicho: z.string().trim().max(1000),
    publico: z.string().trim().max(1000),
    tom: z.enum(["direto", "acolhedor", "descontraído"]),
    objetivo: z.enum(["vender", "engajar"]),
  }),
});
export type GenerationInput = z.infer<typeof generationSchema>;
export type GenerationResult = { output: string; error: null } | { output: null; error: string };

export function buildGenerationInput(fields: Fields): GenerationInput {
  return generationSchema.parse({
    tema: fields.product.trim() + (fields.price.trim() ? ` — Preço: R$ ${fields.price.trim()}` : ""),
    formato: fields.format === "reels" ? "Roteiro de Reels" : "Legenda",
    perfil: { nicho: fields.niche, publico: fields.audience, tom: fields.tone, objetivo: fields.goal },
  });
}

export function readOutput(value: unknown): string | null {
  if (!value || typeof value !== "object" || !("output" in value)) return null;
  return typeof value.output === "string" && value.output.trim() ? value.output : null;
}