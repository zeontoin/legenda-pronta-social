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
const hook = "Um toque de estilo para deixar o seu dia ainda mais especial. ✨";
const text = "Nosso vestido midi floral é leve, confortável e perfeito para acompanhar você nos seus melhores momentos.\n\nPor R$ 129,90, ele pode ser o seu próximo favorito! 💙";
const cta = "Gostou? Chame a gente no direct e escolha o seu.";
const hashtags = "#ModaFeminina #LookDoDia #FeitoParaVocê";
export const sampleCaption = [hook, text, cta].join("\n\n");
export const sampleContent = [sampleCaption, hashtags].join("\n\n");
export function getSampleResult(format: string) {
  return {
    title: "Vestido midi floral: seu próximo favorito",
    format: format === "reels" ? "Roteiro de Reels" : "Legenda",
    hook, caption: sampleCaption, cta, hashtags,
    blocks: format === "reels" ? [
      { title: "Cena 1", text: hook, visual: "Comece com um close na estampa floral e abra o enquadramento para mostrar o vestido inteiro." },
      { title: "Cena 2", text: "Leve, confortável e cheio de estilo para acompanhar seus melhores momentos.", visual: "Mostre o vestido em movimento e destaque o caimento e os detalhes do tecido." },
      { title: "Cena 3", text: "Seu próximo favorito por R$ 129,90. Chame a gente no direct!", visual: "Finalize com o look completo. Na tela, exiba o preço e a chamada para enviar uma mensagem." },
    ] : [{ title: "Texto da legenda", text, visual: null }],
  };
}
export function getFullSampleContent(format: string) {
  const result = getSampleResult(format);
  return [
    `Título: ${result.title}`, `Formato: ${result.format}`, `Gancho\n${result.hook}`,
    ...result.blocks.map(block => `${block.title}\n${block.text}${block.visual ? `\nDireção visual: ${block.visual}` : ""}`),
    `Legenda\n${result.caption}`, `Chamada para ação\n${result.cta}`, `Hashtags\n${result.hashtags}`,
  ].join("\n\n");
}
