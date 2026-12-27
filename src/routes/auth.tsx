import { createFileRoute, Link, useNavigate, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { LockKeyhole } from "lucide-react";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => { const { data } = await supabase.auth.getUser(); if (data.user) throw redirect({ to: "/admin" }); },
  head: () => ({ meta: [{ title: "Acesso administrativo — Legenda Pronta" }, { name: "description", content: "Entre para administrar o Legenda Pronta." }, { property: "og:title", content: "Acesso administrativo — Legenda Pronta" }, { property: "og:description", content: "Área restrita ao administrador." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: Auth,
});
function Auth() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false); const [forgot, setForgot] = useState(false); const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false); useEffect(() => setReady(true), []);
  async function submit() {
    if (busy) return;
    if (!z.string().trim().email().max(255).safeParse(email).success) { setMessage("Informe um e-mail válido."); return; }
    setBusy(true); setMessage("");
    try {
      if (forgot) { const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` }); setMessage(error ? "Não foi possível enviar o link. Tente novamente." : "Se houver uma conta para esse e-mail, você receberá um link para redefinir a senha."); }
      else { const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (error) setMessage("Não foi possível entrar. Confira seu e-mail e senha."); else await navigate({ to: "/admin", replace: true }); }
    } catch { setMessage("Não foi possível conectar. Tente novamente."); }
    finally { setBusy(false); }
  }
  return <main className="auth-shell"><div className="form-card auth-card"><span className="section-icon"><LockKeyhole /></span><h1>{forgot ? "Recuperar acesso" : "Acesso administrativo"}</h1><p className="card-description">Área exclusiva para administrar o Legenda Pronta. Não há cadastro público de usuários.</p><form onSubmit={e => { e.preventDefault(); void submit(); }}><div className="field"><label htmlFor="email">E-mail</label><Input id="email" type="email" autoComplete="email" maxLength={255} required value={email} onChange={e => setEmail(e.target.value)} /></div>{!forgot && <div className="field"><label htmlFor="password">Senha</label><Input id="password" type="password" autoComplete="current-password" maxLength={200} required value={password} onChange={e => setPassword(e.target.value)} /></div>}{message && <p className="form-error" role="status">{message}</p>}<button className="generate-button" disabled={!ready || busy}>{busy ? "Aguarde…" : forgot ? "Enviar link de recuperação" : "Entrar"}</button></form><button type="button" className="copy-button auth-secondary" onClick={() => { setForgot(!forgot); setMessage(""); }}>{forgot ? "Voltar para o login" : "Esqueci minha senha"}</button><Link to="/" className="text-primary">Voltar ao início</Link></div></main>;
}
