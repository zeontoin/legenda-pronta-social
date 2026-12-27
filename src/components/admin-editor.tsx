import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { adminSaveSchema, sectionLabels, type AdminRecord, type Section } from "@/lib/admin";
import { getAdminRecords, saveAdminRecord } from "@/lib/admin.functions";

export function AdminEditor({ section, record, onClose }: { section: Section; record: AdminRecord | null; onClose: () => void }) {
  const contact = record && "nome" in record ? record : null;
  const delivery = record && "data_entrega" in record ? record : null;
  const reminder = record && "data_lembrete" in record ? record : null;
  const [nome, setNome] = useState(contact?.nome ?? ""); const [whatsapp, setWhatsapp] = useState(contact?.whatsapp ?? "");
  const [nomeLoja, setNomeLoja] = useState(contact?.nome_loja ?? ""); const [oQueVende, setOQueVende] = useState(contact?.o_que_vende ?? ""); const [postsPorSemana, setPosts] = useState(contact?.posts_por_semana ?? 3);
  const [status, setStatus] = useState(record && "status" in record ? record.status : section === "clients" ? "novo" : "pendente");
  const [clientId, setClientId] = useState(delivery?.client_id ?? reminder?.client_id ?? "");
  const [titulo, setTitulo] = useState(delivery?.titulo ?? reminder?.titulo ?? ""); const [nota, setNota] = useState(delivery?.descricao ?? reminder?.nota ?? "");
  const [data, setData] = useState(delivery?.data_entrega ?? (reminder ? localDateTime(reminder.data_lembrete) : "")); const [concluido, setConcluido] = useState(reminder?.concluido ?? false);
  const [error, setError] = useState(""); const [clientPage, setClientPage] = useState(1);
  const fetchClients = useServerFn(getAdminRecords);
  const clients = useQuery({ queryKey: ["admin-client-options", clientPage], queryFn: () => fetchClients({ data: { section: "clients", page: clientPage } }), enabled: section === "deliveries" || section === "reminders" });
  const queryClient = useQueryClient(); const save = useServerFn(saveAdminRecord);
  const mutation = useMutation({ mutationFn: save, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["admin"] }); await queryClient.invalidateQueries({ queryKey: ["admin-client-options"] }); onClose(); }, onError: () => setError("Não foi possível salvar. Confira os campos e tente novamente.") });
  function submit() {
    if (mutation.isPending) return; setError("");
    let values: unknown;
    if (section === "leads" || section === "clients") values = { id: record?.id ?? null, nome, whatsapp, nomeLoja, oQueVende, postsPorSemana, status };
    else if (section === "deliveries") values = { id: record?.id ?? null, clientId, titulo, descricao: nota, data, status };
    else { const date = new Date(data); if (Number.isNaN(date.getTime())) { setError("Informe a data e hora do lembrete."); return; } values = { id: record?.id ?? null, clientId: clientId || null, titulo, nota, data: date.toISOString(), concluido }; }
    const parsed = adminSaveSchema.safeParse({ section, values });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira os campos."); return; }
    mutation.mutate({ data: parsed.data });
  }
  return <section className="form-card admin-editor" aria-labelledby="editor-title"><div className="result-heading"><h2 id="editor-title">{record ? "Editar" : "Novo registro"} — {sectionLabels[section]}</h2><button type="button" className="copy-button" onClick={onClose}>Fechar edição</button></div><form onSubmit={e => { e.preventDefault(); submit(); }}>
    {section === "leads" || section === "clients" ? <><div className="lead-grid"><Field label="Nome" id="edit-nome"><Input id="edit-nome" required maxLength={120} value={nome} onChange={e => setNome(e.target.value)} /></Field><Field label="WhatsApp do contato" id="edit-whatsapp"><Input id="edit-whatsapp" type="tel" required maxLength={30} value={whatsapp} onChange={e => setWhatsapp(e.target.value)} /></Field></div><Field label="Loja" id="edit-loja"><Input id="edit-loja" required maxLength={160} value={nomeLoja} onChange={e => setNomeLoja(e.target.value)} /></Field><Field label="Produtos ou serviços" id="edit-vende"><Textarea id="edit-vende" required maxLength={1000} value={oQueVende} onChange={e => setOQueVende(e.target.value)} /></Field><Field label="Posts semanais" id="edit-posts"><Input id="edit-posts" type="number" min={1} max={100} required value={postsPorSemana || ""} onChange={e => setPosts(Number(e.target.value))} /></Field>{section === "clients" && <StatusSelect label="Situação do cliente" value={status} onChange={setStatus} options={[['novo','Novo'],['ativo','Ativo'],['pausado','Pausado']]} />}</>
    : <><Field label="Cliente vinculado" id="edit-client"><Select value={clientId || "none"} onValueChange={v => setClientId(v === "none" ? "" : v)}><SelectTrigger id="edit-client"><SelectValue placeholder="Escolha um cliente" /></SelectTrigger><SelectContent>{section === "reminders" && <SelectItem value="none">Sem cliente</SelectItem>}{clients.data?.rows.map(client => "nome_loja" in client && <SelectItem key={client.id} value={client.id}>{client.nome_loja} — {client.nome}</SelectItem>)}</SelectContent></Select></Field>{clients.isError && <p role="alert" className="form-error">Não foi possível carregar os clientes.</p>}<div className="pagination"><button type="button" className="copy-button" disabled={clientPage <= 1} onClick={() => setClientPage(p => p - 1)}>Clientes anteriores</button><span>Página {clientPage}</span><button type="button" className="copy-button" disabled={clientPage * 20 >= (clients.data?.count ?? 0)} onClick={() => setClientPage(p => p + 1)}>Mais clientes</button></div><Field label="Título" id="edit-title"><Input id="edit-title" required maxLength={200} value={titulo} onChange={e => setTitulo(e.target.value)} /></Field><Field label={section === "deliveries" ? "Descrição da entrega" : "Anotações"} id="edit-nota"><Textarea id="edit-nota" maxLength={4000} value={nota} onChange={e => setNota(e.target.value)} /></Field><Field label={section === "deliveries" ? "Data da entrega" : "Data e hora do lembrete"} id="edit-data"><Input id="edit-data" required type={section === "deliveries" ? "date" : "datetime-local"} value={data} onChange={e => setData(e.target.value)} /></Field>{section === "deliveries" ? <StatusSelect label="Situação da entrega" value={status} onChange={setStatus} options={[["pendente", "Pendente"], ["em_producao", "Em produção"], ["entregue", "Entregue"]]} /> : <label className="consent-label" htmlFor="edit-done"><Checkbox id="edit-done" checked={concluido} onCheckedChange={v => setConcluido(v === true)} />Lembrete concluído</label>}</>}
    {error && <p className="form-error" role="alert">{error}</p>}<button className="generate-button" disabled={mutation.isPending}>{mutation.isPending ? "Salvando…" : "Salvar registro"}</button>
  </form></section>;
}
function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) { return <div className="field"><label htmlFor={id}>{label}</label>{children}</div>; }
function StatusSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) { return <Field label={label} id="edit-status"><Select value={value} onValueChange={onChange}><SelectTrigger id="edit-status"><SelectValue /></SelectTrigger><SelectContent>{options.map(([v, text]) => <SelectItem key={v} value={v}>{text}</SelectItem>)}</SelectContent></Select></Field>; }
function localDateTime(value: string) { const date = new Date(value); return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
