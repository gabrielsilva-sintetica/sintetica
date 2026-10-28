// Teste de costura: o PainelClient REAL do agente (services/agente/src/painel/client.ts) contra a painel-api REAL.
// Não usa servidor falso. Chamado por rodar.sh, que sobe a API e prepara os dados no Postgres de teste.
// Entrada (variáveis de ambiente): API_URL, INTERNAL_KEY, THREAD_ID, PROJECT.
// Nunca imprime a chave. Saída: uma linha por chamada, com o essencial da resposta.
import { PainelApiHttp, PainelApiError } from "../../../agente/src/painel/client.ts";
import { validarRascunho } from "../../../agente/src/tools/packet.ts";

const { API_URL, INTERNAL_KEY, THREAD_ID, PROJECT } = process.env;
if (!API_URL || !INTERNAL_KEY || !THREAD_ID || !PROJECT) throw new Error("faltam API_URL, INTERNAL_KEY, THREAD_ID ou PROJECT");

const painel = new PainelApiHttp({ baseUrl: API_URL, internalKey: INTERNAL_KEY, sessionId: "sessao-de-costura-0001" });
let falhas = 0;
const curto = (v, n = 150) => {
  const t = JSON.stringify(v) ?? "(sem corpo)";
  return t.length > n ? `${t.slice(0, n)}…` : t;
};
function confere(nome, ok, resposta) {
  if (!ok) falhas++;
  console.log(`${ok ? "OK   " : "FALHA"} ${nome} -> ${curto(resposta)}`);
}
async function passo(nome, fn, valida) {
  try {
    const r = await fn();
    confere(nome, valida ? valida(r) : true, r);
    return r;
  } catch (e) {
    confere(nome, false, e instanceof PainelApiError ? { status: e.status, code: e.code, message: e.message } : String(e));
    return undefined;
  }
}
/** Chama e devolve o erro do envelope do contrato 06 (para provar o formato dos erros). */
async function erroDe(fn) {
  try {
    await fn();
    return "sem erro";
  } catch (e) {
    return e instanceof PainelApiError ? { status: e.status, code: e.code } : String(e);
  }
}

// ---- leituras (o contrato 06 manda /v1/interno/<rota>)
await passo("GET state", () => painel.ler("state"), (r) => typeof r.now === "string" && Array.isArray(r.active_projects) && Array.isArray(r.pending));
await passo("GET projects", () => painel.ler("projects", { status: "active", slug: PROJECT }), (r) => r.length === 1 && r[0].slug === PROJECT);
await passo("GET demands", () => painel.ler("demands", { project: PROJECT }), (r) => Array.isArray(r));

// ---- classificar_e_organizar (POST organize, idempotente)
const idemOrg = `${THREAD_ID}:toolu_org`;
const org = await passo(
  "POST organize",
  () =>
    painel.escrever(
      "organize",
      {
        reason: "costura: criar demanda e duas tarefas",
        operations: [
          { op: "create_demand", project: PROJECT, title: "Demanda da costura", description: "Criada pelo PainelClient real" },
          { op: "create_task", project: PROJECT, title: "Tarefa A da costura", tags: ["costura"] },
          { op: "create_task", project: PROJECT, title: "Tarefa B da costura", tags: ["costura"] },
        ],
      },
      idemOrg,
    ),
  (r) => r.applied === 3,
);
await passo(
  "POST organize (reenvio, mesma Idempotency-Key)",
  () => painel.escrever("organize", { operations: [{ op: "create_demand", project: PROJECT, title: "Não pode duplicar" }] }, idemOrg),
  (r) => JSON.stringify(r) === JSON.stringify(org),
);
const tasks = await passo("GET tasks", () => painel.ler("tasks", { project: PROJECT, tag: "costura" }), (r) => r.length === 2);
if (tasks) await passo("GET tasks/{id}", () => painel.ler(`tasks/${encodeURIComponent(tasks[0].id)}`), (r) => r.project === PROJECT && Array.isArray(r.packets));
await passo("GET agents", () => painel.ler("agents"), (r) => Array.isArray(r));
await passo("GET accounts", () => painel.ler("accounts"), (r) => Array.isArray(r));
await passo("GET runs", () => painel.ler("runs", { project: PROJECT }), (r) => Array.isArray(r));
await passo("GET events", () => painel.ler("events", { project: PROJECT }), (r) => Array.isArray(r));
await passo("GET continuity", () => painel.ler("continuity", { q: "costura" }), (r) => Array.isArray(r));
await passo("GET usage", () => painel.ler("usage"), (r) => typeof r.total === "object");
await passo("GET repo-md (404: MD ainda não salvo)", () => erroDe(() => painel.ler("repo-md", { path: "docs/nao-existe.md" })), (r) => r.status === 404 && r.code === "not_found");

// ---- rascunhar_packet (o rascunho passa antes pelo mesmo zod que o agente usa)
const rascunho = {
  project: PROJECT,
  title: "Packet da costura",
  assignee: { tool: "claude_code", reason: "teste de costura" },
  repo: "gabrielsilva-sintetica/sintetica",
  branch: "fix/costura-porta-interna",
  ref_commit: "2913a7c",
  objective_md: "Provar que o rascunho do agente vira packet válido na API real.",
  read: ["CLAUDE.md"],
  touch: ["services/painel-api/**"],
  do_not_touch: ["supabase/**"],
  invariants: ["Nenhum segredo em log"],
  acceptance: [{ id: "C-1", check: "o teste de costura passa", verify: "command", command: "bash services/painel-api/tests/costura/rodar.sh" }],
  budget_hint: { layer: "worker", max_minutes: 10 },
};
const v = validarRascunho(rascunho);
confere("validarRascunho (zod do agente)", v.ok, v.ok ? "ok" : v.erros);
const pkt = await passo(
  "POST packets",
  () => painel.escrever("packets", { schema: "a2a.packet.v1", status: "draft", packet: rascunho }, `${THREAD_ID}:toolu_pkt`),
  (r) => /^PKT-\d{8}-\d{3}$/.test(r.code) && r.status === "draft",
);

// ---- ferramenta confirm: cria a pending_action, confere; o clique cria o comando
const args = { packet_code: pkt.code, summary: "Despachar o packet da costura ao Claude Code" };
const criada = await passo(
  "POST pending-actions",
  () => painel.criarPendingAction({ thread_id: THREAD_ID, tool: "despachar_packet", args, summary: args.summary, idempotency_key: `${THREAD_ID}:toolu_conf` }),
  (r) => typeof r.id === "string" && typeof r.expires_at === "string",
);
const minutos = (Date.parse(criada.expires_at) - Date.now()) / 60000;
confere("expires_at = agora + 30 min", minutos > 29 && minutos <= 30.1, { minutos: Number(minutos.toFixed(2)) });
await passo(
  "POST pending-actions (reenvio, mesma Idempotency-Key)",
  () => painel.criarPendingAction({ thread_id: THREAD_ID, tool: "despachar_packet", args, summary: args.summary, idempotency_key: `${THREAD_ID}:toolu_conf` }),
  (r) => r.id === criada.id,
);
await passo("GET pending-actions/{id} (antes do clique)", () => painel.lerPendingAction(criada.id), (r) => r.status === "pending");
const clique = await fetch(`${API_URL}/v1/painel/chat/actions/${criada.id}/approve`, { method: "POST" });
const cliqueCorpo = await clique.json();
confere("POST /v1/painel/chat/actions/{id}/approve (clique do usuário)", clique.status === 200 && cliqueCorpo.status === "executed", { status: clique.status, corpo: cliqueCorpo });
await passo("GET pending-actions/{id} (depois do clique)", () => painel.lerPendingAction(criada.id), (r) => r.status === "executed");

// ---- usage (idempotente por request_id)
const linha = {
  thread_id: THREAD_ID,
  layer: "manager",
  model: "claude-opus-5-5",
  input_tokens: 900,
  output_tokens: 120,
  cache_creation_input_tokens: 25000,
  cache_read_input_tokens: 0,
  cost_usd: 0.1234,
  request_id: `msg_costura_${Date.now()}`,
  purpose: "chat",
};
await passo("POST usage", () => painel.registrarUso(linha));
await passo("POST usage (reenvio, mesmo request_id)", () => painel.registrarUso(linha));
await passo("GET usage?group=layer", () => painel.ler("usage", { group: "layer" }), (r) => r.groups.some((g) => g.key === "manager"));

// ---- erro no envelope do contrato 06
await passo(
  "POST pending-actions inválido vira PainelApiError",
  () => erroDe(() => painel.criarPendingAction({ thread_id: THREAD_ID, tool: "listar_projetos", args: {}, summary: "x", idempotency_key: "x" })),
  (r) => r.status === 422 && r.code === "validation_failed",
);

console.log(falhas === 0 ? "\nCOSTURA OK: o PainelClient do agente fala com a painel-api real." : `\nCOSTURA COM ${falhas} FALHA(S).`);
process.exit(falhas === 0 ? 0 : 1);
