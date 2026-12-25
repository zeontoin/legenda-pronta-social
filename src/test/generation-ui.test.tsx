import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { Route } from "@/routes/index";

const { generateMock } = vi.hoisted(() => ({ generateMock: vi.fn() }));
vi.mock("@/lib/generation.functions", () => ({ generateContent: generateMock }));
vi.mock("@tanstack/react-start", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-start")>(),
  useServerFn: () => generateMock,
}));
afterEach(() => { cleanup(); localStorage.clear(); vi.clearAllMocks(); vi.unstubAllGlobals(); });
function openPage() {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  const Page = Route.options.component as ComponentType;
  render(<QueryClientProvider client={new QueryClient()}><Page /></QueryClientProvider>);
  fireEvent.change(screen.getByLabelText("Tema ou nome do produto"), { target: { value: "Bolo artesanal" } });
}
describe("generation screen", () => {
  it("renders returned Markdown safely and copies its exact text", async () => {
    const output = "# Meu post\n\n**Bolo artesanal**\n\n- Feito para você\n\n<script>alert(1)</script>";
    generateMock.mockResolvedValue({ output, error: null });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    openPage();
    fireEvent.click(screen.getByRole("button", { name: "Gerar conteúdo" }));
    expect(await screen.findByRole("heading", { name: "Meu post" })).toBeVisible();
    expect(screen.getByText("Bolo artesanal", { selector: "strong" })).toBeVisible();
    expect(document.querySelector(".markdown-content script")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Copiar conteúdo" }));
    await screen.findByText("Conteúdo copiado!");
    expect(writeText).toHaveBeenCalledWith(output);
  });
  it("shows loading, blocks duplicate submissions, and allows retry on failure", async () => {
    let finish!: (value: { output: null; error: string }) => void;
    generateMock.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    openPage();
    fireEvent.click(screen.getByRole("button", { name: "Gerar conteúdo" }));
    expect(await screen.findByRole("button", { name: "Gerando conteúdo…" })).toBeDisabled();
    await waitFor(() => expect(generateMock).toHaveBeenCalledTimes(1));
    finish({ output: null, error: "O n8n recusou a chave de acesso." });
    expect(await screen.findByRole("alert")).toHaveTextContent("O n8n recusou a chave de acesso.");
    generateMock.mockResolvedValueOnce({ output: "# Novo post", error: null });
    fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("heading", { name: "Novo post" })).toBeVisible();
  });
});