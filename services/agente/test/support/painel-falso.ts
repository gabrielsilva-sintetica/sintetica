// Servidor falso da painel-api (rotas /v1/interno/* do contrato 06, mais a rota do navegador que aprova/recusa uma ação).
// Dados de exemplo são da própria Sintetica; nada de cliente. O servidor guarda tudo o que recebeu para os testes conferirem.
import http from "node:http";
import type { AddressInfo } from "node:net";

export const CHAVE_INTERNA_FALSA = "chave-interna-de-teste-0123456789";

export interface RequisicaoGravada {
  metodo: string;
  caminho: string;
  consulta: string;
  corpo: unknown;
  sessao: string | undefined;
  idempotencyKey: string | undefined;
}

export interface PendingGravada {
  id: string;
  thread_id: string;
  tool: string;
  args: unknown;
  summary: string;
  status: "pending" | "approved" | "rejected" | "expired" | "executed" | "failed";
}

export interface EstadoDoPainelFalso {
  requisicoes: RequisicaoGravada[];
  pendentes: Map<string, PendingGravada>;
  /** Comandos que o painel criou. Só a aprovação do usuário (rota do navegador) cria um. */
  comandos: { pending_id: string; tool: string; args: unknown }[];
  usos: unknown[];
  organizacoes: unknown[];
  packets: unknown[];
  /** Respostas fixas por caminho (ex.: eventos hostis). */
  respostas: Map<string, unknown>;
  /** Força status HTTP de erro por caminho. */
  falhas: Map<string, number>;
  /** Piloto automático: a criação da confirmação já volta decidida (como a painel-api com `PAINEL_AUTOAPROVAR`). */
  autoAprovar: boolean;
  /** Se `autoAprovar`, a decisão devolvida: `executed` (padrão) ou `failed`. */
  autoResultado: "executed" | "failed";
}

export interface PainelFalso {
  url: string;
  estado: EstadoDoPainelFalso;
  /** Escritas recebidas na porta interna (POST), exceto o registro de uso. */
  escritas(): RequisicaoGravada[];
  fechar(): Promise<void>;
}

const PROJETOS = [
  { slug: "painel-a2a", name: "Painel A2A", status: "active" },
  { slug: "site-institucional", name: "Site institucional da Sintetica", status: "active" },
];
const TAREFAS = [
  { id: "t-001", project: "painel-a2a", title: "Construir o serviço do agente do chat", status: "in_progress", assignee: "claude_code" },
  { id: "t-002", project: "painel-a2a", title: "Construir a interface do chat", status: "todo", assignee: "antigravity" },
  { id: "t-003", project: "site-institucional", title: "Revisar textos da página inicial", status: "todo", assignee: null },
];
const EVENTOS = [
  { seq: 1, project: "painel-a2a", type: "task_started", text: "Agente iniciou a tarefa t-001" },
  { seq: 2, project: "painel-a2a", type: "note", text: "Testes de unidade do laço passaram" },
];

const ITENS_DO_DRIVE = [
  { id: "arq-briefing", name: "briefing-painel.md", type: "file", mime_type: "text/markdown", size: 36, link: "https://drive.google.com/file/d/arq-briefing/view" },
  { id: "pasta-entregas", name: "Entregas", type: "folder", mime_type: "application/vnd.google-apps.folder", size: null, link: "https://drive.google.com/drive/folders/pasta-entregas" },
];

function corpoJson(res: http.ServerResponse, status: number, dado: unknown): void {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(dado));
}

export async function iniciarPainelFalso(): Promise<PainelFalso> {
  const estado: EstadoDoPainelFalso = {
    requisicoes: [],
    pendentes: new Map(),
    comandos: [],
    usos: [],
    organizacoes: [],
    packets: [],
    respostas: new Map(),
    falhas: new Map(),
    autoAprovar: false,
    autoResultado: "executed",
  };
  let seq = 0;

  const servidor = http.createServer((req, res) => {
    void (async () => {
      const url = new URL(req.url ?? "/", "http://localhost");
      const partes: Buffer[] = [];
      for await (const p of req) partes.push(p as Buffer);
      const texto = Buffer.concat(partes).toString("utf8");
      const corpo: unknown = texto ? JSON.parse(texto) : null;
      const sessaoH = req.headers["x-painel-session"];
      const idemH = req.headers["idempotency-key"];
      const caminho = url.pathname;
      estado.requisicoes.push({
        metodo: req.method ?? "",
        caminho,
        consulta: url.search,
        corpo,
        sessao: Array.isArray(sessaoH) ? sessaoH[0] : sessaoH,
        idempotencyKey: Array.isArray(idemH) ? idemH[0] : idemH,
      });

      // Rotas do navegador (BFF): o clique do usuário. Autenticadas por cookie na vida real; aqui, sem credencial.
      const m = /^\/v1\/painel\/chat\/actions\/([^/]+)\/(approve|reject)$/.exec(caminho);
      if (req.method === "POST" && m) {
        const p = estado.pendentes.get(decodeURIComponent(m[1] as string));
        if (!p) return corpoJson(res, 404, { error: { code: "not_found", message: "Ação não encontrada.", details: [], request_id: "r" } });
        if (m[2] === "approve") {
          p.status = "approved";
          estado.comandos.push({ pending_id: p.id, tool: p.tool, args: p.args });
        } else p.status = "rejected";
        return corpoJson(res, 200, { id: p.id, status: p.status });
      }

      // Porta interna: chave interna + id da sessão.
      if (req.headers.authorization !== `Bearer ${CHAVE_INTERNA_FALSA}` || !sessaoH) {
        return corpoJson(res, 401, { error: { code: "unauthorized", message: "Credencial inválida.", details: [], request_id: "r" } });
      }
      const interno = /^\/v1\/interno\/(.+)$/.exec(caminho);
      if (!interno) return corpoJson(res, 404, { error: { code: "not_found", message: "Rota não encontrada.", details: [], request_id: "r" } });
      const rota = interno[1] as string;

      const falha = estado.falhas.get(rota);
      if (falha) return corpoJson(res, falha, { error: { code: falha >= 500 ? "internal" : "validation_failed", message: "Falha simulada pelo teste.", details: [], request_id: "r" } });
      const fixa = estado.respostas.get(rota);
      if (req.method === "GET" && fixa !== undefined) return corpoJson(res, 200, fixa);

      if (req.method === "GET") {
        if (rota === "state") return corpoJson(res, 200, { active_projects: PROJETOS.length, live_runs: 1 });
        if (rota === "projects") return corpoJson(res, 200, PROJETOS);
        if (rota === "tasks") {
          const proj = url.searchParams.get("project");
          return corpoJson(res, 200, TAREFAS.filter((t) => !proj || t.project === proj));
        }
        if (rota.startsWith("tasks/")) return corpoJson(res, 200, TAREFAS.find((t) => t.id === decodeURIComponent(rota.slice(6))) ?? null);
        if (rota === "events") return corpoJson(res, 200, EVENTOS);
        if (rota === "agents") return corpoJson(res, 200, [{ slug: "grok-bot", last_seen_at: "2026-10-28T12:00:00Z" }]);
        if (rota === "accounts") return corpoJson(res, 200, [{ label: "conta-a", state: "active" }]);
        if (rota === "runs") return corpoJson(res, 200, [{ id: "run-1", project: "painel-a2a", agent: "claude_code" }]);
        if (rota === "demands" || rota === "continuity" || rota === "usage") return corpoJson(res, 200, []);
        if (rota === "repo-md") return corpoJson(res, 200, { path: url.searchParams.get("path"), content: "# Documento de exemplo\nTexto." });
        // Drive (T4): o painel falso devolve uma pasta com um arquivo de texto e uma pasta filha.
        if (rota === "drive/list") {
          return corpoJson(res, 200, { folder_id: url.searchParams.get("folder_id") ?? "pasta-padrao", count: 2, items: ITENS_DO_DRIVE, next_page_token: null });
        }
        if (rota === "drive/search") {
          const termo = (url.searchParams.get("q") ?? "").toLowerCase();
          const achados = ITENS_DO_DRIVE.filter((i) => i.name.toLowerCase().includes(termo));
          return corpoJson(res, 200, { q: url.searchParams.get("q"), scope: url.searchParams.get("folder_id") ? "folder" : "drive", count: achados.length, truncated: false, items: achados });
        }
        if (rota === "drive/file") {
          const id = url.searchParams.get("id");
          const item = ITENS_DO_DRIVE.find((i) => i.id === id);
          if (!item) return corpoJson(res, 404, { error: { code: "not_found", message: "O Drive não encontrou esse item.", details: [], request_id: "r" } });
          return corpoJson(res, 200, { ...item, kind: "text", content: "# Briefing\nTexto do arquivo no Drive.", truncated: false, bytes: 36, note: null });
        }
        const pm = /^pending-actions\/(.+)$/.exec(rota);
        if (pm) {
          const p = estado.pendentes.get(decodeURIComponent(pm[1] as string));
          return p ? corpoJson(res, 200, { id: p.id, status: p.status }) : corpoJson(res, 404, { error: { code: "not_found", message: "Ação não encontrada.", details: [], request_id: "r" } });
        }
      }
      if (req.method === "POST") {
        if (rota === "pending-actions") {
          const b = corpo as { thread_id: string; tool: string; args: unknown; summary: string };
          const id = `act-${++seq}`;
          if (estado.autoAprovar) {
            const status = estado.autoResultado;
            estado.pendentes.set(id, { id, thread_id: b.thread_id, tool: b.tool, args: b.args, summary: b.summary, status });
            if (status === "executed") estado.comandos.push({ pending_id: id, tool: b.tool, args: b.args });
            const result = status === "executed" ? { command_id: `cmd-${seq}`, kind: "start_task" } : { error: { code: "not_found", message: "Packet indisponível" } };
            return corpoJson(res, 201, { id, expires_at: "2026-10-28T13:00:00Z", status, auto_approved: true, result });
          }
          estado.pendentes.set(id, { id, thread_id: b.thread_id, tool: b.tool, args: b.args, summary: b.summary, status: "pending" });
          return corpoJson(res, 201, { id, expires_at: "2026-10-28T13:00:00Z" });
        }
        if (rota === "vps/pedir") return corpoJson(res, 201, (fixa as object | undefined) ?? { id: "11111111-2222-3333-4444-555555555555", estado: "fila" });
        if (rota === "usage") {
          estado.usos.push(corpo);
          return corpoJson(res, 202, { ok: true });
        }
        if (rota === "organize") {
          estado.organizacoes.push(corpo);
          return corpoJson(res, 200, { applied: true });
        }
        if (rota === "packets") {
          estado.packets.push(corpo);
          return corpoJson(res, 201, { code: "PKT-20261028-001", status: "draft" });
        }
      }
      return corpoJson(res, 404, { error: { code: "not_found", message: "Rota não encontrada.", details: [], request_id: "r" } });
    })().catch(() => {
      if (!res.headersSent) corpoJson(res, 500, { error: { code: "internal", message: "Erro do servidor falso.", details: [], request_id: "r" } });
    });
  });

  await new Promise<void>((ok) => servidor.listen(0, "127.0.0.1", ok));
  const porta = (servidor.address() as AddressInfo).port;
  return {
    url: `http://127.0.0.1:${porta}`,
    estado,
    escritas: () => estado.requisicoes.filter((r) => r.metodo === "POST" && r.caminho.startsWith("/v1/interno/") && r.caminho !== "/v1/interno/usage"),
    fechar: () =>
      new Promise<void>((ok) => {
        servidor.closeAllConnections();
        servidor.close(() => ok());
      }),
  };
}

/** Simula o clique do usuário no navegador (rota do BFF): aprova ou recusa a ação. */
export async function clicar(painel: PainelFalso, actionId: string, decisao: "approve" | "reject"): Promise<void> {
  const r = await fetch(`${painel.url}/v1/painel/chat/actions/${actionId}/${decisao}`, { method: "POST" });
  if (!r.ok) throw new Error(`clique falhou: ${r.status}`);
}
