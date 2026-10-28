// T3: catálogo de ferramentas do contrato 07 (seção 4), com esquema estrito de argumentos (zod, sem campos extras).
// Classes: `read` roda direto; `internal_write` só altera dados do painel; `confirm` NUNCA executa aqui: o laço apenas
// cria uma pending_action e espera o botão do usuário. Tudo passa por /v1/interno/*.
import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { ToolClass } from "../events.ts";
import { validarCaminhoMd, validarRepo } from "../seguranca.ts";
import { executarDelegacao } from "./delegar.ts";
import { rascunhoDePacket, validarRascunho } from "./packet.ts";
import { ErroDeFerramenta, type ToolCtx, type ToolDef, type ToolOutput } from "./tipos.ts";

// ---------- pedaços de esquema reutilizados ----------
const slug = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,62}$/, "slug em minúsculas (letras, números, ponto, hífen, sublinhado)");
const idCurto = z.string().min(1).max(80);
const limit = z.number().int().min(1).max(200).optional().describe("itens por página (máximo 200)");
const texto200 = z.string().min(1).max(200);
/** Caminho relativo dentro de um repositório: sem espaço, sem `..`, sem barra inicial (impede código inline no campo). */
const caminhoNoRepo = z
  .string()
  .min(1)
  .max(300)
  .regex(/^[A-Za-z0-9._][A-Za-z0-9._/-]*$/, "caminho relativo sem espaços nem caracteres especiais")
  .refine((p) => !p.split("/").includes(".."), "caminho não pode conter '..'");
const resumoDoBotao = z
  .string()
  .min(1)
  .max(300)
  .describe("Uma linha em PT-BR para o botão de confirmação: o que vai acontecer, para quem e com que custo estimado");

function aparar(t: string, n = 140): string {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

function contar(data: unknown): string {
  if (Array.isArray(data)) return `${data.length} ${data.length === 1 ? "item" : "itens"}`;
  if (data && typeof data === "object") {
    for (const v of Object.values(data)) if (Array.isArray(v)) return `${v.length} ${v.length === 1 ? "item" : "itens"}`;
  }
  return "ok";
}

// ---------- fábrica ----------
interface Especificacao<S extends z.ZodObject> {
  name: string;
  class: ToolClass;
  description: string;
  schema: S;
  descrever(a: z.infer<S>): string;
  executar?(ctx: ToolCtx, a: z.infer<S>): Promise<ToolOutput>;
}

function gerarInputSchema(schema: z.ZodObject): Record<string, unknown> {
  const { $schema: _descartado, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto;
}

function definir<S extends z.ZodObject>(spec: Especificacao<S>): ToolDef {
  const def: ToolDef = {
    name: spec.name,
    class: spec.class,
    description: spec.description,
    schema: spec.schema,
    inputSchema: gerarInputSchema(spec.schema),
    descrever: (a) => aparar(spec.descrever(a as z.infer<S>)),
    ...(spec.executar ? { executar: (ctx, a) => spec.executar!(ctx, a as z.infer<S>) } : {}),
  };
  if (spec.class === "confirm" && spec.executar) throw new Error(`Ferramenta de confirmação não pode ter executar: ${spec.name}`);
  return def;
}

/** Leitura simples: repassa os argumentos como filtros de GET /v1/interno/<caminho>. */
function leitura<S extends z.ZodObject>(
  name: string,
  caminho: string,
  description: string,
  schema: S,
  descrever: (a: z.infer<S>) => string,
): ToolDef {
  return definir({
    name,
    class: "read",
    description,
    schema,
    descrever,
    async executar(ctx, a) {
      const data = await ctx.painel.ler(caminho, a as Record<string, string | number | boolean | undefined>);
      return { data, origem: name, resumo: contar(data) };
    },
  });
}

const PAGINACAO = "Paginação por cursor (`after_id`/`after_seq`), sem offset.";

// ---------- leitura ----------
const LEITURAS: ToolDef[] = [
  leitura(
    "listar_projetos",
    "projects",
    "Lista os projetos do painel (slug, nome, estado). Use para saber quais projetos existem antes de filtrar outras consultas.",
    z.strictObject({ status: z.string().max(40).optional().describe("filtro de estado, ex.: active") }),
    (a) => (a.status ? `Listando projetos (${a.status})` : "Listando projetos"),
  ),
  leitura(
    "listar_demandas",
    "demands",
    `Lista as demandas (pedidos que agrupam tarefas). ${PAGINACAO}`,
    z.strictObject({ project: slug.optional(), status: z.string().max(40).optional(), after_id: idCurto.optional(), limit }),
    (a) => `Listando demandas${a.project ? ` do projeto ${a.project}` : ""}`,
  ),
  leitura(
    "listar_tarefas",
    "tasks",
    `Lista tarefas com filtros combináveis. Use \`q\` para busca por texto. ${PAGINACAO}`,
    z.strictObject({
      project: slug.optional(),
      demand: idCurto.optional(),
      status: z.string().max(40).optional(),
      assignee: z.string().max(80).optional(),
      tag: z.string().max(60).optional(),
      q: texto200.optional(),
      after_id: idCurto.optional(),
      limit,
    }),
    (a) => `Listando tarefas${a.project ? ` do projeto ${a.project}` : ""}${a.status ? ` (${a.status})` : ""}`,
  ),
  definir({
    name: "ver_tarefa",
    class: "read",
    description: "Mostra uma tarefa completa pelo id: descrição, estado, responsável, packet ligado e histórico.",
    schema: z.strictObject({ id: idCurto }),
    descrever: (a) => `Abrindo a tarefa ${a.id}`,
    async executar(ctx, a) {
      const data = await ctx.painel.ler(`tasks/${encodeURIComponent(a.id)}`);
      return { data, origem: "ver_tarefa", resumo: "tarefa lida" };
    },
  }),
  leitura(
    "ver_agentes",
    "agents",
    "Estado dos agentes (Grok Bot, Claude Code, Cursor, Antigravity, Colab…): último sinal de vida, conta em uso e o que fazem agora.",
    z.strictObject({ slug: slug.optional().describe("slug do agente; sem ele, lista todos") }),
    (a) => (a.slug ? `Consultando o agente ${a.slug}` : "Consultando os agentes"),
  ),
  leitura(
    "ver_contas",
    "accounts",
    "Contas de IA em rodízio: rótulo, estado (ativa, limite atingido), ordem e quando o limite volta. Nunca traz credenciais.",
    z.strictObject({}),
    () => "Consultando as contas de IA",
  ),
  leitura(
    "ver_execucoes_ao_vivo",
    "runs",
    "Execuções em andamento e recentes: quem executa, em qual projeto, em qual etapa.",
    z.strictObject({ project: slug.optional() }),
    (a) => `Consultando execuções ao vivo${a.project ? ` do projeto ${a.project}` : ""}`,
  ),
  leitura(
    "ver_eventos",
    "events",
    `Linha do tempo de eventos dos agentes, mais novos por último. ${PAGINACAO} Para volume grande use delegar_leitura.`,
    z.strictObject({ project: slug.optional(), run_id: idCurto.optional(), after_seq: z.number().int().min(0).optional(), limit }),
    (a) => `Lendo eventos${a.project ? ` do projeto ${a.project}` : ""}${a.run_id ? ` da execução ${a.run_id}` : ""}`,
  ),
  leitura(
    "buscar_continuidade",
    "continuity",
    "Busca nos documentos de continuidade (memórias e MDs de execução salvos no banco) por texto.",
    z.strictObject({ project: slug.optional(), q: texto200 }),
    (a) => `Buscando continuidade: ${aparar(a.q, 80)}`,
  ),
  definir({
    name: "ler_md_repositorio",
    class: "read",
    description:
      "Lê um arquivo .md de um repositório permitido pelo caminho relativo (ex.: processo/01_REGRAS_DE_EXECUCAO.md). Padrão: o da Sintetica; o de front-end (gabrielsilva-sintetica/aprendizado-frontend) também é legível. Só .md; nunca arquivos de segredo.",
    schema: z.strictObject({ repo: z.string().max(120).optional().describe("dono/nome; padrão: o repositório da Sintetica"), path: z.string().min(1).max(300) }),
    descrever: (a) => `Lendo ${aparar(a.path, 100)}`,
    async executar(ctx, a) {
      const caminho = validarCaminhoMd(a.path);
      if (!caminho.ok) throw new ErroDeFerramenta(`Caminho recusado: ${caminho.motivo}.`);
      const repo = a.repo ?? ctx.config.reposPermitidos[0] ?? "";
      const r = validarRepo(repo, ctx.config.reposPermitidos);
      if (!r.ok) throw new ErroDeFerramenta(`Repositório recusado: ${r.motivo}.`);
      const data = await ctx.painel.ler("repo-md", { repo, path: caminho.caminho });
      return { data, origem: `ler_md_repositorio:${caminho.caminho}`, resumo: `arquivo lido (${caminho.caminho})` };
    },
  }),
  leitura(
    "ver_custos",
    "usage",
    "Custo de IA agregado (tabela de uso): total e por camada, modelo ou dia.",
    z.strictObject({
      from: z.iso.date().optional().describe("data inicial AAAA-MM-DD"),
      to: z.iso.date().optional().describe("data final AAAA-MM-DD"),
      group: z.enum(["layer", "model", "day"]).optional(),
    }),
    (a) => `Consultando custos${a.group ? ` por ${a.group}` : ""}`,
  ),
  definir({
    name: "delegar_leitura",
    class: "read",
    description:
      "Entrega uma leitura volumosa a uma camada mais barata e devolve só o resumo. `scout` (Haiku) lê em massa e devolve JSON com fatos e fontes; `worker` (Sonnet) lê repositório, procura arquivos e depura, com resposta curta. Informe a pergunta e o escopo (de onde vem o material).",
    schema: z.strictObject({
      layer: z.enum(["scout", "worker"]),
      question: z.string().min(1).max(2000).describe("o que você quer saber, em PT-BR"),
      scope: z.strictObject({
        source: z.enum(["events", "continuity", "repo_md", "live_runs", "tasks"]),
        project: slug.optional(),
        run_id: idCurto.optional(),
        q: texto200.optional(),
        repo: z.string().max(120).optional(),
        path: z.string().max(300).optional().describe("caminho do .md quando source=repo_md"),
        since_seq: z.number().int().min(0).optional(),
        limit,
      }),
    }),
    descrever: (a) => `Delegando leitura ao ${a.layer}: ${aparar(a.question, 90)}`,
    executar: (ctx, a) => executarDelegacao(ctx, a),
  }),
];

// ---------- escrita interna (só dados do painel; sem confirmação) ----------
const operacao = z.discriminatedUnion("op", [
  z.strictObject({
    op: z.literal("link_item"),
    item_kind: z.enum(["event", "task"]),
    item_id: idCurto,
    project: slug.optional(),
    demand_id: idCurto.optional(),
    concept: z.string().max(120).optional(),
    tags: z.array(z.string().max(60)).max(20).optional(),
  }),
  z.strictObject({ op: z.literal("create_demand"), project: slug, title: z.string().min(1).max(140), description: z.string().max(4000).optional() }),
  z.strictObject({
    op: z.literal("create_task"),
    project: slug,
    demand_id: idCurto.optional(),
    title: z.string().min(1).max(140),
    description: z.string().max(4000).optional(),
    assignee: z.string().max(80).optional(),
    tags: z.array(z.string().max(60)).max(20).optional(),
  }),
  z.strictObject({
    op: z.literal("update_task"),
    task_id: idCurto,
    title: z.string().min(1).max(140).optional(),
    description: z.string().max(4000).optional(),
    status: z.string().max(40).optional(),
    tags: z.array(z.string().max(60)).max(20).optional(),
  }),
]);

const ESCRITAS: ToolDef[] = [
  definir({
    name: "classificar_e_organizar",
    class: "internal_write",
    description:
      "Organiza o trabalho DENTRO do painel: liga eventos e tarefas a projeto, demanda, conceito e tags; cria e atualiza demandas e tarefas do painel. Não dispara nada fora do banco e não pede confirmação. Até 20 operações por chamada.",
    schema: z.strictObject({ reason: z.string().min(1).max(300).describe("por que organizar assim, em uma linha"), operations: z.array(operacao).min(1).max(20) }),
    descrever: (a) => `Organizando no painel (${a.operations.length} ${a.operations.length === 1 ? "operação" : "operações"})`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("organize", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "classificar_e_organizar", resumo: `${a.operations.length} operação(ões) aplicada(s)` };
    },
  }),
  definir({
    name: "rascunhar_packet",
    class: "internal_write",
    description:
      "Cria um packet em rascunho (draft) validado pelo contrato do packet. Recusa se faltar aceite verificável: cada item de `acceptance` precisa de `verify` e, conforme o tipo, de `command` (command, grep, file_exists = caminho) ou `expected` (manual). O código PKT-… é atribuído pelo painel. Não despacha nada.",
    schema: z.strictObject({ packet: rascunhoDePacket }),
    descrever: (a) => `Rascunhando packet: ${aparar(a.packet.title, 100)}`,
    async executar(ctx, a) {
      const v = validarRascunho(a.packet);
      if (!v.ok) throw new ErroDeFerramenta(`Packet recusado pelo contrato: ${v.erros.join("; ")}.`);
      const data = await ctx.painel.escrever("packets", { schema: "a2a.packet.v1", status: "draft", packet: v.rascunho }, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: "rascunhar_packet", resumo: "rascunho criado" };
    },
  }),
];

// ---------- confirmação (nunca executam aqui) ----------
const CONFIRMACOES: ToolDef[] = [
  definir({
    name: "despachar_packet",
    class: "confirm",
    description: "Pede para despachar um packet: cria o comando start_task para o agente certo. Só acontece se a pessoa aprovar no botão.",
    schema: z.strictObject({ packet_code: z.string().regex(/^PKT-[0-9]{8}-[0-9]{3}$/), agent_slug: slug.optional(), summary: resumoDoBotao }),
    descrever: (a) => `Pedindo confirmação para despachar ${a.packet_code}`,
  }),
  definir({
    name: "enviar_comando_agente",
    class: "confirm",
    description: "Pede para enviar um comando a um agente: send_message, pause, resume ou stop. Só acontece se a pessoa aprovar.",
    schema: z
      .strictObject({
        agent_slug: slug,
        action: z.enum(["send_message", "pause", "resume", "stop"]),
        message: z.string().min(1).max(4000).optional().describe("obrigatório quando action=send_message"),
        summary: resumoDoBotao,
      })
      .refine((a) => a.action !== "send_message" || !!a.message, { path: ["message"], message: 'action=send_message exige "message"' }),
    descrever: (a) => `Pedindo confirmação: ${a.action} em ${a.agent_slug}`,
  }),
  definir({
    name: "trocar_conta",
    class: "confirm",
    description: "Pede para trocar a conta de IA de um agente (switch_account). Só acontece se a pessoa aprovar.",
    schema: z.strictObject({ agent_slug: slug, account_label: z.string().min(1).max(80), summary: resumoDoBotao }),
    descrever: (a) => `Pedindo confirmação: trocar ${a.agent_slug} para a conta ${a.account_label}`,
  }),
  definir({
    name: "iniciar_job_colab",
    class: "confirm",
    description:
      "Pede para iniciar um job pesado no Colab (comando run_colab_job). O script já tem de estar no repositório: informe o caminho, nunca código inline. Só acontece se a pessoa aprovar.",
    schema: z.strictObject({
      project: slug,
      session_name: z
        .string()
        .regex(/^[a-z0-9-]{3,41}$/, "somente a-z, 0-9 e hífen, de 3 a 41 caracteres")
        .describe("nome da sessão do job: a-z, 0-9 e hífen, de 3 a 41 caracteres"),
      script: caminhoNoRepo.describe("caminho do script no repositório (nunca código inline)"),
      repo: z.string().regex(/^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/, "use dono/nome").optional().describe("repositório que contém o script (dono/nome)"),
      ref: z.string().regex(/^[A-Za-z0-9._/-]{1,120}$/, "branch, tag ou commit sem espaços").optional().describe("branch, tag ou commit do repositório"),
      runtime: z.string().regex(/^[a-z0-9-]{2,40}$/, "ex.: cpu, gpu-t4").optional().describe("ambiente de execução, ex.: cpu ou gpu-t4"),
      inputs: z.array(z.string().min(1).max(300)).max(50).optional().describe("lista de caminhos locais de entrada do job"),
      log_path: caminhoNoRepo.optional().describe("onde salvar o log em MD no repositório"),
      agent_slug: slug.optional().describe("agente observado; sem ele a API usa o destinatário padrão"),
      summary: resumoDoBotao,
    }),
    descrever: (a) => `Pedindo confirmação: job no Colab ${a.session_name} (${a.script})`,
  }),
  definir({
    name: "delegar_cursor",
    class: "confirm",
    description: "Pede para delegar um packet ao Cursor Cloud Agent (delegate_cursor). Só acontece se a pessoa aprovar.",
    schema: z.strictObject({ project: slug, packet_code: z.string().regex(/^PKT-[0-9]{8}-[0-9]{3}$/), summary: resumoDoBotao }),
    descrever: (a) => `Pedindo confirmação: delegar ${a.packet_code} ao Cursor`,
  }),
  definir({
    name: "cancelar_tarefa",
    class: "confirm",
    description: "Pede para cancelar uma tarefa (muda o estado). Só acontece se a pessoa aprovar.",
    schema: z.strictObject({ task_id: idCurto, reason: z.string().min(1).max(300), summary: resumoDoBotao }),
    descrever: (a) => `Pedindo confirmação: cancelar a tarefa ${a.task_id}`,
  }),
  definir({
    name: "arquivar_projeto",
    class: "confirm",
    description: "Pede para arquivar um projeto (muda o estado). Só acontece se a pessoa aprovar.",
    schema: z.strictObject({ project: slug, reason: z.string().min(1).max(300), summary: resumoDoBotao }),
    descrever: (a) => `Pedindo confirmação: arquivar o projeto ${a.project}`,
  }),
];

// ---------- B10: repositório vivo, coleções, conexões e pendências ----------
/** Caminho de arquivo no repositório (código incluso): sem espaço, sem barra invertida, sem `..`; a API ainda aplica a lista de recusa. */
const caminhoDeCodigo = z
  .string()
  .min(1)
  .max(300)
  .regex(/^[^\s\\]+$/, "caminho relativo sem espaços nem barra invertida")
  .refine((p) => !p.startsWith("/") && !p.split("/").includes(".."), "caminho relativo, sem '..' nem barra inicial");
const refDoGit = z.string().min(1).max(100).regex(/^[A-Za-z0-9._/-]+$/, "ramo, tag ou hash").refine((r) => !r.includes(".."), "ref inválida");
const repoOpcional = z
  .string()
  .max(120)
  .optional()
  .describe("dono/nome; padrão: o repositório da Sintetica. O de front-end é gabrielsilva-sintetica/aprendizado-frontend (só leitura)");
const slugDeColecao = z.string().regex(/^[a-z0-9][a-z0-9-]{0,62}$/, "slug em kebab-case (a-z, 0-9 e hífen)");

/** Confere o repositório contra a lista permitida antes de chamar a API (a API confere de novo). */
function repoDaChamada(ctx: ToolCtx, repo: string | undefined): string {
  const escolhido = repo ?? ctx.config.reposPermitidos[0] ?? "";
  const r = validarRepo(escolhido, ctx.config.reposPermitidos);
  if (!r.ok) throw new ErroDeFerramenta(`Repositório recusado: ${r.motivo}.`);
  return escolhido;
}

const REPO_V2: ToolDef[] = [
  definir({
    name: "listar_arvore_repo",
    class: "read",
    description:
      "Mostra a árvore de pastas e arquivos de um repositório permitido (o da Sintetica, padrão, ou o de front-end; ramo padrão ou `ref`). Visão geral: pastas fundas vêm resumidas com a contagem de arquivos; aumente `depth` ou passe `path` para abrir uma pasta. Nunca lista arquivos de segredo.",
    schema: z.strictObject({
      repo: repoOpcional,
      path: caminhoDeCodigo.optional().describe("pasta a abrir (ex.: services/agente)"),
      ref: refDoGit.optional(),
      depth: z.number().int().min(1).max(6).optional().describe("níveis abaixo da pasta (padrão 2)"),
      limit: z.number().int().min(1).max(1000).optional(),
    }),
    descrever: (a) => `Listando a árvore do repositório${a.path ? ` em ${aparar(a.path, 80)}` : ""}`,
    async executar(ctx, a) {
      const repo = repoDaChamada(ctx, a.repo);
      const data = await ctx.painel.ler("repo/tree", { repo, path: a.path, ref: a.ref, depth: a.depth, limit: a.limit });
      return { data, origem: `listar_arvore_repo:${a.path ?? "/"}`, resumo: contar((data as { entries?: unknown })?.entries) };
    },
  }),
  definir({
    name: "ler_arquivo_repo",
    class: "read",
    description:
      "Lê um arquivo de TEXTO de um repositório permitido (o da Sintetica, padrão, ou o de front-end; código, MD, JSON, SQL...), até 200 KB. No front-end, comece pela porta de entrada do contrato 11 §5. Recusa arquivo de segredo, binário e pasta. Cite sempre repositório, caminho e o `sha` devolvido.",
    schema: z.strictObject({ repo: repoOpcional, path: caminhoDeCodigo, ref: refDoGit.optional() }),
    descrever: (a) => `Lendo ${aparar(a.path, 100)}`,
    async executar(ctx, a) {
      const repo = repoDaChamada(ctx, a.repo);
      const data = await ctx.painel.ler("repo/file", { repo, path: a.path, ref: a.ref });
      return { data, origem: `ler_arquivo_repo:${a.path}`, resumo: `arquivo lido (${a.path})` };
    },
  }),
  definir({
    name: "buscar_no_repo",
    class: "read",
    description:
      "Procura um texto no código de um repositório permitido (o da Sintetica, padrão, ou o de front-end; busca do GitHub no ramo padrão; pode atrasar minutos depois de um push). O termo não pode ter ':' nem aspas. Devolve caminhos e trechos.",
    schema: z.strictObject({
      repo: repoOpcional,
      q: z.string().min(1).max(100).regex(/^[^:"\p{Cc}]+$/u, "sem ':' nem aspas").describe("texto a procurar"),
      path: caminhoDeCodigo.optional().describe("limita a uma pasta"),
      limit: z.number().int().min(1).max(30).optional(),
    }),
    descrever: (a) => `Buscando "${aparar(a.q, 60)}" no repositório`,
    async executar(ctx, a) {
      const repo = repoDaChamada(ctx, a.repo);
      const data = await ctx.painel.ler("repo/search", { repo, q: a.q, path: a.path, limit: a.limit });
      return { data, origem: `buscar_no_repo:${aparar(a.q, 40)}`, resumo: contar((data as { results?: unknown })?.results) };
    },
  }),
  definir({
    name: "ver_commits_repo",
    class: "read",
    description: "Lista os últimos commits de um repositório permitido (o da Sintetica, padrão, ou o de front-end; sha curto, primeira linha da mensagem, autor, data), de um ramo ou de um arquivo.",
    schema: z.strictObject({ repo: repoOpcional, ref: refDoGit.optional(), path: caminhoDeCodigo.optional(), limit: z.number().int().min(1).max(50).optional() }),
    descrever: (a) => `Vendo commits${a.path ? ` de ${aparar(a.path, 80)}` : ""}`,
    async executar(ctx, a) {
      const repo = repoDaChamada(ctx, a.repo);
      const data = await ctx.painel.ler("repo/commits", { repo, ref: a.ref, path: a.path, limit: a.limit });
      return { data, origem: "ver_commits_repo", resumo: contar((data as { commits?: unknown })?.commits) };
    },
  }),
];

const DADOS_V2: ToolDef[] = [
  leitura(
    "listar_colecoes",
    "collections",
    "Lista as coleções do painel (tabelas flexíveis para decisões, listas, registros). Devolve slug, título e projeto.",
    z.strictObject({ slug: slugDeColecao.optional(), project: slug.optional(), limit }),
    (a) => (a.slug ? `Abrindo a coleção ${a.slug}` : "Listando coleções"),
  ),
  definir({
    name: "consultar_colecao",
    class: "read",
    description:
      "Consulta os registros de uma coleção do painel: por `key`, por `tags` ou por conteúdo (`contains`, um objeto JSON que o registro precisa conter). Paginação por `cursor`. Antes de gerar imagem ou vídeo, consulte `componentes` (o catálogo do contrato 11 §3); para conceitos de design do front-end, `conhecimento-frontend`.",
    schema: z.strictObject({
      collection: slugDeColecao,
      key: z.string().min(1).max(200).optional(),
      tags: z.array(z.string().min(1).max(60)).max(10).optional(),
      contains: z.record(z.string(), z.unknown()).optional(),
      limit,
      cursor: z.string().max(300).optional(),
      order: z.enum(["asc", "desc"]).optional(),
    }),
    descrever: (a) => `Consultando a coleção ${a.collection}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("collections/query", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: `consultar_colecao:${a.collection}`, resumo: contar((data as { items?: unknown })?.items) };
    },
  }),
  leitura("listar_conexoes", "connections", "Lista as conexões cadastradas (APIs, MCPs, CLIs, webhooks): tipo, estado registrado, MD de documentação e o NOME do segredo (nunca o valor). O estado é o último registro, não uma checagem feita agora.", z.strictObject({}), () => "Listando conexões"),
  leitura("ver_pendencias", "pending", "Lista as confirmações que esperam o botão da pessoa (ainda não expiraram): ferramenta, resumo e quando vencem.", z.strictObject({}), () => "Vendo confirmações em aberto"),
];

const ESCRITAS_V2: ToolDef[] = [
  definir({
    name: "gravar_registros",
    class: "internal_write",
    description:
      "Grava registros em uma coleção do painel (só dados do painel; não age fora dele). Cada registro PRECISA de `key` estável: reenviar a mesma chave atualiza em vez de duplicar. Use `auto_create` para criar a coleção se ela não existir. Até 50 registros por chamada.",
    schema: z.strictObject({
      collection: slugDeColecao,
      records: z
        .array(
          z.strictObject({
            key: z.string().min(1).max(200),
            data: z.record(z.string(), z.unknown()),
            tags: z.array(z.string().min(1).max(60)).max(10).optional(),
          }),
        )
        .min(1)
        .max(50),
      merge: z.boolean().optional().describe("true = junta os campos ao registro existente"),
      auto_create: z.boolean().optional(),
    }),
    descrever: (a) => `Gravando ${a.records.length} ${a.records.length === 1 ? "registro" : "registros"} em ${a.collection}`,
    async executar(ctx, a) {
      const data = await ctx.painel.escrever("collections/records", a, `${ctx.threadId}:${ctx.toolUseId}`);
      return { data, origem: `gravar_registros:${a.collection}`, resumo: `${a.records.length} registro(s) gravado(s)` };
    },
  }),
];

const CONFIRMACOES_V2: ToolDef[] = [
  definir({
    name: "apagar_registro",
    class: "confirm",
    description:
      "Pede para apagar um registro de uma coleção do painel (baixa lógica: o registro some das consultas, mas continua no banco). Só acontece se a pessoa aprovar no botão.",
    schema: z.strictObject({ collection: slugDeColecao, key: z.string().min(1).max(200), reason: z.string().min(1).max(300), summary: resumoDoBotao }),
    descrever: (a) => `Pedindo confirmação: apagar ${aparar(a.key, 60)} da coleção ${a.collection}`,
  }),
];

/** Ordem do contrato 07: as ferramentas originais primeiro e SEM mudança (a ordem importa para o cache de prompt);
 *  as da B10 entram no fim. */
export const CATALOGO: readonly ToolDef[] = [
  ...LEITURAS,
  ...ESCRITAS,
  ...CONFIRMACOES,
  ...REPO_V2,
  ...DADOS_V2,
  ...ESCRITAS_V2,
  ...CONFIRMACOES_V2,
];

const POR_NOME = new Map(CATALOGO.map((t) => [t.name, t]));
export function obterFerramenta(nome: string): ToolDef | undefined {
  return POR_NOME.get(nome);
}

/** Lista determinística para o parâmetro `tools` da API. */
export function ferramentasParaApi(): Anthropic.Tool[] {
  return CATALOGO.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: t.inputSchema as Anthropic.Tool.InputSchema,
  }));
}
