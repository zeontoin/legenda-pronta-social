export interface Fields {
  niche: string;
  audience: string;
  tone: string;
  goal: string;
  product: string;
  price: string;
  format: string;
}
export const defaultFields: Fields = { niche: "", audience: "", tone: "direto", goal: "vender", product: "", price: "", format: "legenda" };
export function restoreFields(raw: string | null): Fields {
  if (!raw) return { ...defaultFields };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { ...defaultFields };
    const result = { ...defaultFields };
    for (const key of Object.keys(defaultFields) as (keyof Fields)[]) {
      if (key in parsed) {
        const value: unknown = (parsed as Record<string, unknown>)[key];
        if (typeof value === "string") result[key] = value;
      }
    }
    if (!["direto", "acolhedor", "descontraído"].includes(result.tone)) result.tone = defaultFields.tone;
    if (!["vender", "engajar"].includes(result.goal)) result.goal = defaultFields.goal;
    if (!["legenda", "reels"].includes(result.format)) result.format = defaultFields.format;
    return result;
  } catch { return { ...defaultFields }; }
}
export const sampleContent = "Um toque de estilo para deixar o seu dia ainda mais especial. ✨\n\nNosso vestido midi floral é leve, confortável e perfeito para acompanhar você nos seus melhores momentos.\n\nPor R$ 129,90, ele pode ser o seu próximo favorito! 💙\n\nGostou? Chame a gente no direct e escolha o seu.\n\n#ModaFeminina #LookDoDia #FeitoParaVocê";
