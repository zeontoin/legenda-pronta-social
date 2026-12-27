import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCheck, MessageCircle, ArrowRight, ShieldCheck } from "lucide-react";
import { createLead } from "@/lib/lead.functions";
import { buildWhatsAppUrl, defaultLeadValues, leadSchema, type LeadFormValues } from "@/lib/business";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

export function LeadForm() {
  const [values, setValues] = useState<LeadFormValues>({ ...defaultLeadValues });
  const [submitted, setSubmitted] = useState<LeadFormValues | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [trap, setTrap] = useState("");
  const save = useServerFn(createLead);
  const mutation = useMutation({ mutationFn: save, retry: false, onSuccess: result => {
    if (result.ok) { setSubmitted({ ...values }); setError(null); }
    else setError(result.error);
  }, onError: () => setError("Não foi possível enviar agora. Tente novamente.") });
  const update = <K extends keyof LeadFormValues>(key: K, value: LeadFormValues[K]) => setValues(previous => ({ ...previous, [key]: value }));
  const whatsappUrl = submitted ? buildWhatsAppUrl(submitted) : null;
  return <section id="quero-usar" className="business-section" aria-labelledby="lead-title">
    <div className="business-pitch"><span className="eyebrow">PARA QUEM FAZ ACONTECER</span><h2>Seu negócio merece<br />ser lembrado.</h2><p>Você cuida do produto. O Legenda Pronta ajuda a encontrar as palavras para divulgá-lo — seja na sua loja ou como afiliado.</p><ul><li><CheckCheck size={18} /> Ideias alinhadas ao que você vende</li><li><CheckCheck size={18} /> Legendas e roteiros de Reels</li><li><CheckCheck size={18} /> Mais clareza para sua rotina de posts</li></ul><div className="tip"><ShieldCheck size={20} /><p>Seus dados de contato ficam protegidos e são usados para conversar sobre o uso do Legenda Pronta no seu negócio.</p></div></div>
    <div className="form-card lead-card"><h2 id="lead-title">Quero usar no meu negócio</h2>
      {submitted ? <div className="lead-success" role="status"><CheckCheck size={34} /><h3>Cadastro recebido!</h3><p>Obrigado, {submitted.nome}. Seu interesse foi registrado para a loja {submitted.nomeLoja}.</p>{whatsappUrl ? <a className="generate-button" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />Falar no WhatsApp</a> : <><button className="generate-button" type="button" disabled><MessageCircle size={18} />Falar no WhatsApp</button><p className="result-disclaimer">O WhatsApp de atendimento ainda não foi configurado. Seu cadastro já está salvo.</p></>}</div>
      : <form onSubmit={event => { event.preventDefault(); if (mutation.isPending) return; setError(null); const parsed = leadSchema.safeParse({ ...values, trap }); if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira os campos."); return; } mutation.mutate({ data: parsed.data }); }}>
        <p className="card-description">Conte um pouco sobre você e sua rotina de divulgação.</p>
        <div className="lead-grid"><div className="field"><label htmlFor="lead-nome">Seu nome</label><Input id="lead-nome" autoComplete="name" maxLength={120} required value={values.nome} onChange={e => update("nome", e.target.value)} /></div><div className="field"><label htmlFor="lead-whatsapp">WhatsApp</label><Input id="lead-whatsapp" type="tel" autoComplete="tel" maxLength={30} required value={values.whatsapp} onChange={e => update("whatsapp", e.target.value)} /></div></div>
        <div className="field"><label htmlFor="lead-loja">Nome da loja</label><Input id="lead-loja" autoComplete="organization" maxLength={160} required value={values.nomeLoja} onChange={e => update("nomeLoja", e.target.value)} /></div>
        <div className="field"><label htmlFor="lead-vende">O que você vende?</label><Textarea id="lead-vende" maxLength={1000} required value={values.oQueVende} onChange={e => update("oQueVende", e.target.value)} /></div>
        <div className="field"><label htmlFor="lead-posts">Quantos posts por semana?</label><Input id="lead-posts" type="number" min={1} max={100} required value={values.postsPorSemana || ""} onChange={e => update("postsPorSemana", Number(e.target.value))} /></div>
        <div className="lead-trap" aria-hidden="true"><label htmlFor="lead-site">Site</label><input id="lead-site" tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></div>
        <label className="consent-label" htmlFor="lead-consent"><Checkbox id="lead-consent" checked={values.consentimento} onCheckedChange={value => update("consentimento", value === true)} /><span>Autorizo o armazenamento dos meus dados pelo Legenda Pronta e o contato por WhatsApp sobre o uso no meu negócio. Posso solicitar a exclusão dos dados pelo canal de atendimento quando disponível.</span></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" className="generate-button" disabled={mutation.isPending}>{mutation.isPending ? "Enviando cadastro…" : "Enviar meu interesse"}<ArrowRight size={18} /></button>
      </form>}
    </div>
  </section>;
}