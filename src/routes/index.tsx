import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, Check, CheckCheck, Copy, FileText, Heart, Lightbulb, LockKeyhole, MessageCircle, ShoppingBag, Sparkles, Store, Video, WandSparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { defaultFields, restoreFields, getSampleResult, getFullSampleContent, type Fields } from "@/lib/content";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Legenda Pronta — Sua próxima ideia começa aqui" },
    { name: "description", content: "Prepare sua loja e seu próximo post em um só lugar. Um exemplo simples de conteúdo, sem conexões externas." },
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
  const [generated, setGenerated] = useState<string | null>(null);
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
  const result = generated === null ? null : getSampleResult(generated);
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
        <p>Conte um pouco sobre sua loja e o que você quer divulgar.<br className="desktop-break" /> A gente dá o primeiro passo. Você coloca a sua personalidade.</p>
      </section>
      <form onSubmit={event => { event.preventDefault(); setGenerated(fields.format); setCopied(null); setCopyError(false); }}>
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
            <div className="field"><label htmlFor="product">Nome do produto</label><Input id="product" placeholder="Ex.: vestido midi floral" value={fields.product} onChange={event => update("product", event.target.value)} /></div>
            <div className="field"><label htmlFor="price">Preço <span className="optional">(opcional)</span></label><div className="price-input"><span>R$</span><Input id="price" inputMode="decimal" placeholder="0,00" value={fields.price} onChange={event => update("price", event.target.value)} /></div></div>
            <Choice label="Formato do conteúdo" value={fields.format} onChange={value => update("format", value)} options={[{ value: "legenda", label: "Legenda", icon: <MessageCircle size={17} /> }, { value: "reels", label: "Roteiro de Reels", icon: <Video size={17} /> }]} />
            <div className="tip"><Lightbulb size={19} /><p><strong>Uma dica rápida</strong>Quanto mais específico o produto, mais fácil imaginar um post que combina com ele.</p></div>
            <button type="submit" className="generate-button" disabled={!ready}><WandSparkles size={19} />Gerar conteúdo<ArrowRight size={18} /></button>
            <p className="demo-note">Modo demonstração · resultado fixo de exemplo</p>
          </section>
        </div>
      </form>
      {result ? <section className="result-panel" aria-labelledby="result-title" aria-live="polite">
        <div className="result-heading"><div><span className="step-label">SEU CONTEÚDO DE EXEMPLO</span><h2 id="result-title">{result.title}</h2></div><span className="result-format">Formato: {result.format}</span></div>
        <p className="result-disclaimer">Exemplo fixo para o formato escolhido. Os dados da sua loja e do produto não alteram este conteúdo.</p>
        <div className="result-cards">
          <article className="result-card hook-card"><h3><Sparkles size={17} />Gancho</h3><p>{result.hook}</p></article>
          <ol className="result-blocks">{result.blocks.map((block, index) => <li key={block.title} className="result-card"><h3><span className="block-number">{String(index + 1).padStart(2, "0")}</span>{block.title}</h3><p>{block.text}</p>{block.visual && <div className="visual-direction"><h4><Video size={15} />Direção visual</h4><p>{block.visual}</p></div>}</li>)}</ol>
          {result.format === "Roteiro de Reels" && <article className="result-card"><h3>Legenda</h3><p>{result.caption}</p></article>}
          <div className="result-details"><article className="result-card"><h3>Chamada para ação</h3><p>{result.cta}</p></article><article className="result-card hashtag-card"><h3>Hashtags</h3><p>{result.hashtags}</p></article></div>
        </div>
        <div className="copy-actions">{[
          { target: "all", label: "Copiar tudo", text: getFullSampleContent(generated ?? "legenda") },
          { target: "caption", label: "Copiar a legenda", text: result.caption },
          { target: "hashtags", label: "Copiar as hashtags", text: result.hashtags },
        ].map(action => <button key={action.target} type="button" className="copy-button" aria-label={action.label} onClick={() => copy(action.target, action.text)}>{copied === action.target ? <Check size={16} /> : <Copy size={16} />}{action.label}</button>)}</div>
        {copied && <p className="copy-feedback" role="status">{copied === "all" ? "Conteúdo completo copiado!" : copied === "caption" ? "Legenda copiada!" : "Hashtags copiadas!"}</p>}
        {copyError && <p className="copy-feedback" role="alert">Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.</p>}
      </section> : <div className="empty-result"><span className="empty-icon"><Sparkles size={23} /></span><div><h3>Um espaço para a sua próxima boa ideia.</h3><p>Preencha os campos e clique em “Gerar conteúdo” para ver um exemplo.</p></div><span className="empty-decoration"><Sparkles size={33} strokeWidth={1} /></span></div>}
      <div className="privacy-note"><LockKeyhole size={13} />Só neste navegador. Sem cadastros, sem conexões externas.</div>
    </main>
    <footer className="site-footer"><span>Feito para quem faz o próprio negócio acontecer.</span><span>Legenda Pronta <span className="footer-spark">✦</span> Menos bloqueio, mais conteúdo.</span></footer>
  </div>;
}
