import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Redefinir senha — Legenda Pronta" }, { name: "description", content: "Redefina sua senha de acesso ao Legenda Pronta." }, { property: "og:title", content: "Redefinir senha — Legenda Pronta" }, { property: "og:description", content: "Recuperação segura de acesso." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const [valid, setValid] = useState(false); const [password, setPassword] = useState(""); const [confirm, setConfirm] = useState(""); const [busy, setBusy] = useState(false); const [message, setMessage] = useState("");
  useEffect(() => { const hash = new URLSearchParams(window.location.hash.slice(1)); if (hash.get("type") !== "recovery") { setMessage("Abra o link de recuperação enviado ao seu e-mail."); return; } void supabase.auth.getSession().then(({ data }) => { setValid(Boolean(data.session)); if (!data.session) setMessage("Este link não é válido ou expirou. Solicite outro no login."); }); }, []);
  return <main className="auth-shell"><div className="form-card auth-card"><h1>Redefinir senha</h1><form onSubmit={async e => { e.preventDefault(); if (!valid || busy) return; if (password.length < 8 || password !== confirm) { setMessage("Use pelo menos 8 caracteres e confirme a mesma senha."); return; } setBusy(true); try { const { error } = await supabase.auth.updateUser({ password }); setMessage(error ? "Não foi possível alterar a senha. Tente novamente." : "Senha alterada. Você já pode entrar com sua nova senha."); } catch { setMessage("Não foi possível conectar. Tente novamente."); } finally { setBusy(false); } }}><div className="field"><label htmlFor="new-password">Nova senha</label><Input id="new-password" type="password" minLength={8} maxLength={200} autoComplete="new-password" required value={password} onChange={e => setPassword(e.target.value)} /></div><div className="field"><label htmlFor="confirm-password">Confirmar nova senha</label><Input id="confirm-password" type="password" maxLength={200} autoComplete="new-password" required value={confirm} onChange={e => setConfirm(e.target.value)} /></div><button className="generate-button" disabled={!valid || busy}>{busy ? "Salvando…" : "Salvar nova senha"}</button></form>{message && <p role="status" className="result-disclaimer">{message}</p>}<Link to="/auth" className="text-primary">Voltar ao login</Link></div></main>;
}
