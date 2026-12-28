import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeadForm } from "@/components/lead-form";
const { save } = vi.hoisted(() => ({ save: vi.fn() }));
vi.mock("@/lib/lead.functions", () => ({ createLead: save }));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
function open() { vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} }); render(<QueryClientProvider client={new QueryClient()}><LeadForm /></QueryClientProvider>); for (const [label,value] of [["Seu nome", "Teste"], ["WhatsApp", "11900000000"], ["Nome da loja", "Loja Teste"], ["O que você vende?", "Produtos"]]) fireEvent.change(screen.getByLabelText(label!), { target: { value } }); }
describe("lead form", () => {
  it("does not submit without consent", async () => { open(); fireEvent.click(screen.getByRole("button", { name: "Enviar meu interesse" })); expect(await screen.findByRole("alert")).toHaveTextContent("Confirme"); expect(save).not.toHaveBeenCalled(); });
  it("saves the lead then shows the Telegram contact button", async () => { save.mockResolvedValue({ ok: true, id: "test-id" }); open(); fireEvent.click(screen.getByRole("checkbox")); fireEvent.click(screen.getByRole("button", { name: "Enviar meu interesse" })); expect(await screen.findByText("Cadastro recebido!")).toBeVisible(); expect(screen.getByRole("link", { name: "Chamar no Telegram" })).toHaveAttribute("href", "https://t.me/zedafaculdade"); expect(save.mock.calls[0]?.[0]).toEqual({ data: expect.objectContaining({ nome: "Teste", consentimento: true, postsPorSemana: 3 }) }); });
  it("does not show contact success if saving fails", async () => { save.mockResolvedValue({ ok: false, error: "Falha ao salvar" }); open(); fireEvent.click(screen.getByRole("checkbox")); fireEvent.click(screen.getByRole("button", { name: "Enviar meu interesse" })); expect(await screen.findByRole("alert")).toHaveTextContent("Falha ao salvar"); expect(screen.queryByRole("link", { name: "Chamar no Telegram" })).toBeNull(); });
});
