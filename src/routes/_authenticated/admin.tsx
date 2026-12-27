import { createFileRoute, Link, useNavigate, useRouter } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { LogOut, Users, ClipboardList, CalendarCheck, Bell, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AdminEditor } from "@/components/admin-editor";
import { getAdminRecords, convertLead } from "@/lib/admin.functions";
import { sections, sectionLabels, type Section, type AdminRecord } from "@/lib/admin";

const searchSchema = z.object({ tab: z.string().default("leads").catch("leads"), page: z.number().default(1).catch(1) });
const safeSection = (tab: string): Section => sections.find(s => s === tab) ?? "leads";
const safePage = (page: number) => Math.max(1, Math.min(10000, Math.floor(page) || 1));
const recordsOptions = (tab: string, page: number) => queryOptions({ queryKey: ["admin", safeSection(tab), safePage(page)], queryFn: () => getAdminRecords({ data: { section: safeSection(tab), page: safePage(page) } }), retry: false });
export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: searchSchema,
  loaderDeps: ({ search }) => ({ tab: search.tab, page: search.page }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(recordsOptions(deps.tab, deps.page)),
  head: () => ({ meta: [{ title: "Painel administrativo — Legenda Pronta" }, { name: "description", content: "Gerencie leads, clientes, entregas e lembretes do Legenda Pronta." }, { property: "og:title", content: "Painel administrativo — Legenda Pronta" }, { property: "og:description", content: "Área restrita de gestão do negócio." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" }] }),
  pendingComponent: () => <main className="auth-shell"><p role="status">Carregando painel…</p></main>,
  errorComponent: AdminError,
  notFoundComponent: () => <main className="auth-shell"><p>Registro não encontrado.</p><Link to="/">Voltar ao início</Link></main>,
  component: Admin,
});
function AdminError() {
  const router = useRouter(); const navigate = useNavigate(); const queryClient = useQueryClient();
  return <main className="auth-shell"><div className="form-card auth-card"><h1>Acesso indisponível</h1><p>Somente a conta com permissão de administrador pode abrir este painel. Confira seu acesso ou tente carregar novamente.</p><button className="generate-button" onClick={() => void router.invalidate()}>Tentar carregar novamente</button><button className="copy-button auth-secondary" onClick={async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); }}>Sair e usar outra conta</button><Link to="/">Voltar ao início</Link></div></main>;
}
function Admin() {
  const search = Route.useSearch(); const section = safeSection(search.tab); const page = safePage(search.page); const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(recordsOptions(section, page));
  const [editing, setEditing] = useState<{ section: Section; record: AdminRecord | null } | null>(null); const [feedback, setFeedback] = useState("");
  const queryClient = useQueryClient(); const convert = useServerFn(convertLead);
  const mutation = useMutation({ mutationFn: convert, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin"] }); await queryClient.invalidateQueries({ queryKey: ["admin-client-options"] }); setFeedback("Lead transformado em cliente. Os dados foram reaproveitados."); }, onError: () => setFeedback("Não foi possível transformar o lead. Tente novamente.") });
  const icons = { leads: Users, clients: ClipboardList, deliveries: CalendarCheck, reminders: Bell };
  return <div className="app-shell"><header className="site-header"><div className="header-inner"><Link to="/" className="brand">legenda<span className="text-primary">pronta.</span></Link><button type="button" className="copy-button" onClick={async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); await navigate({ to: "/auth", replace: true }); }}><LogOut size={16} />Sair</button></div></header><main className="main-container admin-main"><div className="admin-heading"><div><span className="eyebrow">GESTÃO DO NEGÓCIO</span><h1>Painel administrativo</h1><p>Do primeiro contato à próxima entrega, tudo em um só lugar.</p></div><span className="result-format">Acesso restrito</span></div><nav className="admin-tabs" aria-label="Áreas do painel">{sections.map(s => { const Icon = icons[s]; return <Link key={s} to="/admin" search={{ tab: s, page: 1 }} className={section === s ? "active" : ""} onClick={() => { setEditing(null); setFeedback(""); }}><Icon size={18} />{sectionLabels[s]}</Link>; })}</nav>
      <section className="admin-list form-card"><div className="result-heading"><div><h2>{sectionLabels[section]}</h2><p className="card-description">{data.count} registro{data.count === 1 ? "" : "s"} no total</p></div>{section !== "leads" && <button className="copy-button" onClick={() => setEditing({ section, record: null })}><Plus size={16} />Novo registro</button>}</div>{feedback && <p role="status" className="copy-feedback">{feedback}</p>}{data.rows.length === 0 ? <div className="admin-empty"><h3>Nenhum registro por aqui ainda.</h3><p>{section === "leads" ? "Os cadastros do formulário aparecerão nesta área." : "Adicione um registro para começar."}</p></div> : <div className="admin-records">{data.rows.map(record => <article key={record.id} className="admin-record"><div><h3>{"nome_loja" in record ? record.nome_loja : record.titulo}</h3>{"nome" in record ? <><p>{record.nome} · {record.whatsapp}</p><p>{record.o_que_vende}</p><span>{record.posts_por_semana} posts por semana{"status" in record ? ` · ${statusLabel(record.status)}` : ""}</span>{"consentimento_em" in record && <p className="consent-date">Consentimento em {new Date(record.consentimento_em).toLocaleString("pt-BR")}</p>}</> : "data_entrega" in record ? <><p>{record.descricao || "Sem descrição"}</p><span>Entrega: {new Date(`${record.data_entrega}T12:00:00`).toLocaleDateString("pt-BR")} · {statusLabel(record.status)}</span></> : <><p>{record.nota || "Sem anotações"}</p><span>{new Date(record.data_lembrete).toLocaleString("pt-BR")} · {record.concluido ? "Concluído" : "Pendente"}</span></>}</div><div className="admin-actions"><button className="copy-button" onClick={() => setEditing({ section, record })}>Editar registro</button>{section === "leads" && <button className="copy-button" disabled={mutation.isPending} onClick={() => { setFeedback(""); mutation.mutate({ data: { id: record.id } }); }}>{mutation.isPending ? "Convertendo…" : "Transformar em cliente"}</button>}</div></article>)}</div>}<div className="pagination"><button className="copy-button" disabled={page <= 1} onClick={() => void navigate({ search: { tab: section, page: page - 1 } })}>Página anterior</button><span>Página {page}</span><button className="copy-button" disabled={page * 20 >= data.count} onClick={() => void navigate({ search: { tab: section, page: page + 1 } })}>Próxima página</button></div></section>
      {editing && editing.section === section && <AdminEditor key={`${editing.section}-${editing.record?.id ?? "new"}`} section={editing.section} record={editing.record} onClose={() => setEditing(null)} />}
      <p className="result-disclaimer">Lembretes ficam registrados no painel; não há envio automático por WhatsApp.</p>
    </main></div>;
}
function statusLabel(status: string) { return ({ novo: "Novo", ativo: "Ativo", pausado: "Pausado", pendente: "Pendente", em_producao: "Em produção", entregue: "Entregue" } as Record<string, string>)[status] ?? status; }
