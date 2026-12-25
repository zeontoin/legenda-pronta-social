import { readOutput, type GenerationInput, type GenerationResult } from "./generation";

export async function requestContent(input: GenerationInput, url: string | undefined, key: string | undefined): Promise<GenerationResult> {
  if (!url) return { output: null, error: "O endereço do webhook ainda não está configurado. Salve N8N_WEBHOOK_URL nos segredos do projeto." };
  if (!key) return { output: null, error: "A chave do n8n ainda não está configurada. Salve N8N_API_KEY nos segredos do projeto." };
  let target: URL;
  try { target = new URL(url); }
  catch { return { output: null, error: "O endereço salvo em N8N_WEBHOOK_URL não é válido. Confira o valor do segredo." }; }
  if (target.protocol !== "https:" && target.protocol !== "http:") {
    return { output: null, error: "O endereço salvo em N8N_WEBHOOK_URL precisa começar com https://." };
  }
  try {
    const response = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-KEY": key },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(60_000),
      redirect: "error",
    });
    if (!response.ok) {
      // Do not log response bodies: a webhook may echo credentials or private inputs.
      console.error(`n8n webhook returned HTTP ${response.status}`);
      const error = response.status === 401 || response.status === 403
        ? "O n8n recusou a chave de acesso. Confira a chave do webhook e o segredo N8N_API_KEY."
        : response.status === 404
          ? "O webhook não foi encontrado. Confira se o fluxo está ativo no n8n."
          : `O n8n não conseguiu gerar o conteúdo (HTTP ${response.status}). Tente novamente.`;
      return { output: null, error };
    }
    let body: unknown;
    try { body = await response.json(); }
    catch { return { output: null, error: "O n8n respondeu sem um JSON válido. Configure a resposta com o campo output." }; }
    const output = readOutput(body);
    return output ? { output, error: null } : { output: null, error: "O n8n respondeu sem conteúdo no campo output. Confira a resposta do fluxo." };
  } catch (error) {
    return { output: null, error: error != null && typeof error === "object" && "name" in error && (error.name === "TimeoutError" || error.name === "AbortError")
      ? "O n8n demorou demais para responder. Tente novamente."
      : "Não foi possível conectar ao n8n. Confira o fluxo e tente novamente." };
  }
}
