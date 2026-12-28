import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { generateContent } from "@/lib/generation.functions";
import { buildGenerationInput } from "@/lib/generation";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, CheckCheck, Copy, FileText, Heart, Lightbulb, LockKeyhole, MessageCircle, ShoppingBag, Sparkles, Store, Video, WandSparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { defaultFields, restoreFields, type Fields } from "@/lib/content";
import { LeadForm } from "@/components/lead-form";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Legenda Pronta — Sua próxima ideia começa aqui" },
    { name: "description", content: "Legendas e roteiros para pequenos vendedores e afiliados que não sabem o que escrever para divulgar seus produtos." },
    { property: "og:title", content: "Legenda Pronta" },
    { property: "og:description", content: "Menos tempo pensando. Mais tempo criando." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

function Choice({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string; icon: ReactNode }[]; onChange: (value: string) => void }) {
  return <fieldset className="choice-field"><legend>{label}</legend><RadioGroup aria-label={label} value={value} onValueChange={onChange} className={`choice-grid choices-${options.length}`}>
    {options.map(option => <label key={option.value} className={`choice ${value === option.value ? "selected" : ""}`}>
      <RadioGroupItem value={option.value} className="sr-only" />{option.icon}<span>{option.label}</span>
    </label>)}
  </RadioGroup></fieldset>;
}

function Index() {
  const [fields, setFields] = useState<Fields>(defaultFields);
  const [ready, setReady] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const generate = useServerFn(generateContent);
  const generation = useMutation({ mutationFn: generate, retry: false });
  const [formError, setFormError] = useState<string | null>(null);
  const [resultFormat, setResultFormat] = useState("Legenda");
  const [copied, setCopied] = useState<string | null>(null);
  const [copyError, setCopyError] = useState(false);
  useEffect(() => {
    try { setFields(restoreFields(localStorage.getItem("legenda-pronta:fields"))); } catch { setStorageOk(false); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("legenda-pronta:fields", JSON.stringify(fields)); } catch { setStorageOk(false); }
  }, [fields, ready]);
  const update = (key: keyof Fields, value: string) => setFields(previous => ({ ...previous, [key]: value }));
  const output = generation.data?.output ?? null;
  const generationError = formError ?? (generation.isError ? "Não foi possível gerar o conteúdo. Tente novamente." : generation.data?.error);
  function submit() {
    if (generation.isPending) return;
    setCopied(null); setCopyError(false); setFormError(null);
    if (!fields.product.trim()) { setFormError("Informe o tema ou produto antes de gerar."); return; }
    try { const data = buildGenerationInput(fields); setResultFormat(data.formato); generation.mutate({ data }); }
    catch { setFormError("Confira os campos: tema até 2.000 caracteres e perfil até 1.000 caracteres por campo."); }
  }
  async function copy(target: string, text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(target); setCopyError(false); }
    catch { setCopied(null); setCopyError(true); }
  }
  return <div className="app-shell">
    <header className="site-header"><div className="header-inner">
      <a href="#" className="brand" aria-label="Legenda Pronta, início"><span className="brand-icon"><MessageCircle size={21} strokeWidth={2.3} /></span><span>legenda<span className="text-primary">pronta</span><span className="brand-dot">.</span></span></a>
      <span className="header-note"><span className="status-dot" />Seu conteúdo, sem complicação</span>
    </div></header>
    <main className="main-container">
      <section className="intro"><div className="eyebrow"><Sparkles size={14} /> UM EMPURRÃOZINHO PARA SUA CRIATIVIDADE</div>
        <h1>Seu próximo post.<br /><span className="text-primary">Pronto para acontecer.</span></h1>
        <p>Para pequenos vendedores e afiliados que sabem o que vender,<br className="desktop-break" /> mas não sabem o que escrever. Transforme seu produto em uma legenda ou roteiro de Reels.</p>
        <a href="#quero-usar" className="intro-cta">Quero usar no meu negócio <ArrowRight size={16} /></a>
      </section>
      <form onSubmit={event => { event.preventDefault(); submit(); }}>
        <div className="workspace">
          <section className="form-card" aria-labelledby="store-title">
            <div className="card-heading"><span className="section-icon"><Store size={22} /></span><div><div className="step-label">PASSO 01</div><h2 id="store-title">Minha loja</h2></div><span className="step-number">01</span></div>
            <p className="card-description">Uma boa legenda começa com a sua essência.</p>
            <div className="field"><label htmlFor="niche">Qual é o seu nicho?</label><Input id="niche" placeholder="Ex.: moda feminina, confeitaria, beleza" value={fields.niche} onChange={event => update("niche", event.target.value)} /></div>
            <div className="field"><label htmlFor="audience">Para quem você vende?</label><Input id="audience" placeholder="Ex.: mulheres que amam se vestir bem" value={fields.audience} onChange={event => update("audience", event.target.value)} /></div>
            <Choice label="Tom de voz" value={fields.tone} onChange={value => update("tone", value)} options={[{ value: "direto", label: "Direto", icon: <MessageCircle size={16} /> }, { value: "acolhedor", label: "Acolhedor", icon: <Heart size={16} /> }, { value: "descontraído", label: "Descontraído", icon: <Sparkles size={16} /> }]} />
            <Choice label="Qual é o objetivo?" value={fields.goal} onChange={value => update("goal", value)} options={[{ value: "vender", label: "Vender", icon: <ShoppingBag size={16} /> }, { value: "engajar", label: "Engajar", icon: <Heart size={16} /> }]} />
            <div className="save-note" role="status">{storageOk ? <><CheckCheck size={15} />{ready ? "Suas preferências ficam salvas neste navegador." : "Preparando suas preferências…"}</> : <><LockKeyhole size={15} />Não foi possível salvar. Você ainda pode usar a página.</>}</div>
          </section>
          <section className="form-card post-card" aria-labelledby="post-title">
            <div className="card-heading"><span className="section-icon"><FileText size={22} /></span><div><div className="step-label">PASSO 02</div><h2 id="post-title">Novo post</h2></div><span className="step-number">02</span></div>
            <p className="card-description">Agora, vamos dar destaque ao que você vende.</p>
            <div className="field"><label htmlFor="product">Tema ou nome do produto</label><Input id="product" maxLength={1800} placeholder="Ex.: vestido midi floral" value={fields.product} onChange={event => update("product", event.target.value)} /></div>
            <div className="field"><label htmlFor="price">Preço <span className="optional">(opcional)</span></label><div className="price-input"><span>R$</span><Input id="price" inputMode="decimal" placeholder="0,00" value={fields.price} onChange={event => update("price", event.target.value)} /></div></div>
            <Choice label="Formato do conteúdo" value={fields.format} onChange={value => update("format", value)} options={[{ value: "legenda", label: "Legenda", icon: <MessageCircle size={17} /> }, { value: "reels", label: "Roteiro de Reels", icon: <Video size={17} /> }]} />
            <div className="tip"><Lightbulb size={19} /><p><strong>Uma dica rápida</strong>Quanto mais específico o produto, mais fácil imaginar um post que combina com ele.</p></div>
            <button type="submit" className="generate-button" disabled={!ready || generation.isPending}><WandSparkles size={19} />{generation.isPending ? "Gerando conteúdo…" : "Gerar conteúdo"}<ArrowRight size={18} /></button>
            <p className="demo-note">Conteúdo gerado pelo seu fluxo do n8n</p>
          </section>
        </div>
      </form>
      {generation.isPending ? <section className="result-panel" role="status" aria-live="polite"><h2>Gerando seu conteúdo…</h2><p className="result-disclaimer">Aguarde a resposta do n8n. Isso pode levar até um minuto.</p></section>
      : generationError ? <section className="result-panel generation-error" role="alert"><h2>Não foi possível gerar</h2><p>{generationError}</p><button type="button" className="copy-button" onClick={submit}>Tentar novamente</button></section>
      : output ? <section className="result-panel" aria-labelledby="result-title" aria-live="polite">
        <div className="result-heading"><div><span className="step-label">SEU CONTEÚDO</span><h2 id="result-title">Conteúdo gerado</h2></div><span className="result-format">Formato: {resultFormat}</span></div>
        <div className="markdown-content"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{ img: () => null, a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}>{output}</ReactMarkdown></div>
        <div className="copy-actions"><button type="button" className="copy-button" onClick={() => copy("all", output)}>{copied ? <Check size={16} /> : <Copy size={16} />}Copiar conteúdo</button></div>
        {copied && <p className="copy-feedback" role="status">Conteúdo copiado!</p>}
        {copyError && <p className="copy-feedback" role="alert">Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.</p>}
      </section> : <div className="empty-result"><span className="empty-icon"><Sparkles size={23} /></span><div><h3>Um espaço para a sua próxima boa ideia.</h3><p>Preencha os campos e clique em “Gerar conteúdo” para criar seu post.</p></div><span className="empty-decoration"><Sparkles size={33} strokeWidth={1} /></span></div>}
      <div className="privacy-note"><LockKeyhole size={13} />Preferências salvas neste navegador. Ao gerar, o tema e o perfil são enviados ao seu n8n.</div>
      <LeadForm />
    </main>
    <footer className="site-footer"><span>Feito para quem faz o próprio negócio acontecer.</span><span>Legenda Pronta <span className="footer-spark">✦</span> Menos bloqueio, mais conteúdo.</span></footer>
  </div>;
}
