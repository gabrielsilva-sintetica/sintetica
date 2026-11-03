// D3: o Distilla, subagente de front-end do Vega. `invocar_distilla` grava o pedido na fila da VPS (Claude Code na assinatura,
// `src/tools/vps.ts`; o laço da API em src/distilla/laco.ts segue no código, sem uso pela ferramenta); `atribuir_distilla` marca os
// projetos em que ele entra sozinho. Método: agentes/distilla/DISTILLA.md. Registradas no fim do CATALOGO (a ordem das anteriores não muda).
import { z } from "zod";
import { COLECAO_DE_ATRIBUICOES, COLECAO_DE_EXECUCOES } from "../distilla/nomes.ts";
import { ErroDeFerramenta, type ToolDef } from "./tipos.ts";
import { comAviso } from "../metodo.ts";
import { gravarPedidoNaVps } from "./vps.ts";

const slug = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,62}$/, "slug em minúsculas");
const slugAgente = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,159}$/, "slug do agente em minúsculas (como aparece em ver_frota)");

function aparar(t: string, n = 140): string {
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

const esquemaInvocar = z.strictObject({
  modo: z
    .enum(["plano", "polimento", "consulta"])
    .describe("plano = começo de um front-end; polimento = fim de TODA execução de front-end (5 rodadas); consulta = dúvida pontual"),
  missao: z.string().min(3).max(4000).describe("o que o Distilla deve fazer, em uma ou poucas frases"),
  contexto: z
    .string()
    .max(30_000)
    .describe(
      "o contexto que ele precisa e não tem: projeto, público, marca e brandbook, telas e rotas, o que já foi feito e por quem, decisões do Gabriel, restrições. Mande o necessário, não a sua BASE inteira",
    ),
  projeto: slug.optional(),
  repo: z.string().max(120).optional().describe("dono/nome do repositório do projeto"),
  caminhos: z.array(z.string().min(1).max(300)).max(30).optional().describe("arquivos e pastas em foco"),
  rodadas: z.number().int().min(1).max(8).optional().describe("só no polimento; padrão 5"),
  briefing: z
    .string()
    .max(60_000)
    .optional()
    .describe("o briefing estruturado que o Diretor trouxe dos gerentes do repositório (pedir_briefing_ao_diretor); é o que o Distilla lê no lugar do repositório"),
  diretor: slugAgente
    .optional()
    .describe("slug do Diretor Grok do projeto (ver_frota): recebe o plano do Distilla sozinho e distribui nas frentes. Sem ele, o plano volta só para você"),
});

const esquemaBriefing = z.strictObject({
  diretor: slugAgente.describe("slug do Diretor Grok do projeto (o Grok Bot que opera o repositório; ver_frota)"),
  projeto: slug.optional(),
  repo: z.string().max(120).optional().describe("dono/nome do repositório"),
  missao: z.string().min(3).max(4000).describe("o front-end que o Distilla vai planejar ou polir"),
  absorver: z
    .array(z.string().min(2).max(400))
    .min(1)
    .max(30)
    .describe("o que os gerentes devem absorver e resumir: telas, rotas, componentes, tokens, marca, estado atual, testes, decisões"),
  gerentes: z.array(slugAgente).max(10).optional().describe("chats do Claude ou outros gerentes já em execução no repositório, se você souber"),
});

/** Formato do briefing que os gerentes devolvem ao Distilla (vai no pedido ao Diretor). */
const FORMATO_DO_BRIEFING = [
  "BRIEFING PARA O DISTILLA (texto estruturado, nesta ordem, só fatos com caminho):",
  "1. projeto, repositório, branch e quem absorveu (gerente e chat);",
  "2. público, marca e brandbook (caminhos), tom;",
  "3. telas e rotas: caminho de cada uma, o estado atual e o que está abaixo do nível;",
  "4. componentes e tokens existentes (caminhos), biblioteca de UI e versões;",
  "5. o que já foi feito, por quem e em que branch;",
  "6. decisões do Gabriel e restrições;",
  "7. testes e comandos que existem (e2e, axe, larguras);",
  "8. perguntas abertas.",
].join("\n");

const esquemaAtribuir = z.strictObject({
  project: slug,
  ativo: z.boolean().describe("true = o Distilla entra sozinho no front-end deste projeto"),
  notas: z.string().max(1000).optional().describe("marca, brandbook, repositório, telas principais, o que já foi polido"),
});

export const DISTILLA: ToolDef[] = [
  {
    name: "invocar_distilla",
    class: "internal_write",
    description:
      "Chama o Distilla, o seu subagente de front-end (Sonnet 5.5, esforço médio; método em agentes/distilla/DISTILLA.md). Antes, peça o briefing ao Diretor (pedir_briefing_ao_diretor) e passe-o em `briefing`, com o `diretor`: o Distilla não lê o repositório, ele cria e planeja, e o plano dele (sempre em várias frentes: várias branches, gerentes, workers e VMs) vai sozinho ao Diretor para distribuir. Use SEMPRE que houver front-end: no começo (modo plano), no FIM DE TODA EXECUÇÃO de front-end, de qualquer agente (modo polimento, 5 rodadas: estrutura, responsividade, componentes e peças, movimento e som, acabamento) e em dúvidas de front (consulta). " +
      "Ele consulta o índice do próprio repositório de front-end e devolve, por rodada, achados, mudanças com caminho, peças a gerar com o prompt no mini prompt-lens, as frentes (branch, gerente, workers, VM, onde buscar no índice, o que gerar) e testes. Passe o que ele precisa (ele não tem a sua BASE). Ele aparece no chat como subagente; a execução fica gravada em distilla-execucoes.",
    schema: esquemaInvocar,
    inputSchema: (() => {
      const { $schema: _x, ...r } = z.toJSONSchema(esquemaInvocar, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
      return r;
    })(),
    descrever: (a) => {
      const x = a as z.infer<typeof esquemaInvocar>;
      const rotulo = x.modo === "polimento" ? `polimento ${x.rodadas ?? 5}x` : x.modo;
      return aparar(`Distilla (${rotulo}): ${x.missao}`);
    },
    async executar(ctx, a) {
      const x = esquemaInvocar.parse(a);
      // O Distilla roda como Claude Code na VPS (assinatura): aqui só se grava o pedido na fila, sem token de API.
      const NL = String.fromCharCode(10);
      const repo = x.repo?.includes("aprendizado") ? "aprendizado-frontend" : "sintetica";
      const prompt = [
        `Modo: ${x.modo}${x.modo === "polimento" ? ` (${x.rodadas ?? 5} rodadas)` : ""}.`,
        `Missão: ${x.missao}`,
        x.projeto ? `Projeto: ${x.projeto}.` : "",
        x.repo ? `Repositório do projeto: ${x.repo}.` : "",
        x.caminhos?.length ? `Em foco: ${x.caminhos.join(", ")}.` : "",
        x.diretor ? `Diretor que recebe o plano: ${x.diretor}.` : "",
        x.contexto ? `Contexto do Vega:${NL}${x.contexto}` : "",
        x.briefing ? `Briefing do Diretor:${NL}${x.briefing}` : "",
      ].filter(Boolean).join(NL + NL);
      const r = await gravarPedidoNaVps(ctx, { agente: "distilla", titulo: `Distilla (${x.modo}): ${x.missao}`.slice(0, 160), prompt, repo, ...(x.projeto ? { ref: { frente: `distilla:${x.projeto}` } } : {}) });
      return {
        data: { pedido: r.id, estado: r.estado, onde: "o Distilla roda como Claude Code na VPS; o resultado aparece na tela /vps e como aviso do painel" },
        origem: `invocar_distilla:${x.modo}`,
        resumo: aparar(`Distilla (${x.modo}) na fila da VPS: ${x.missao}`, 160),
      };
    },
  },
  {
    name: "atribuir_distilla",
    class: "internal_write",
    description: `Atribui (ou tira) o Distilla de um projeto: nos projetos atribuídos você o chama sozinho em todo front-end, sem esperar pedido. Grava na coleção ${COLECAO_DE_ATRIBUICOES} (chave = projeto). Para ver as atribuições e as execuções: consultar_colecao em ${COLECAO_DE_ATRIBUICOES} e ${COLECAO_DE_EXECUCOES}.`,
    schema: esquemaAtribuir,
    inputSchema: (() => {
      const { $schema: _x, ...r } = z.toJSONSchema(esquemaAtribuir, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
      return r;
    })(),
    descrever: (a) => {
      const x = a as z.infer<typeof esquemaAtribuir>;
      return `${x.ativo ? "Atribuindo" : "Tirando"} o Distilla ${x.ativo ? "ao" : "do"} projeto ${x.project}`;
    },
    async executar(ctx, a) {
      const x = esquemaAtribuir.parse(a);
      const data = await ctx.painel.escrever(
        "collections/records",
        {
          collection: COLECAO_DE_ATRIBUICOES,
          auto_create: true,
          merge: true,
          records: [{ key: x.project, data: { projeto: x.project, ativo: x.ativo, notas: x.notas ?? null, desde: new Date().toISOString() }, tags: ["distilla", x.ativo ? "ativo" : "inativo"] }],
        },
        `${ctx.threadId}:${ctx.toolUseId}`,
      );
      return { data, origem: `atribuir_distilla:${x.project}`, resumo: `Distilla ${x.ativo ? "atribuído ao" : "tirado do"} projeto ${x.project}` };
    },
  },
];

/** O primeiro passo do fluxo do Distilla (no fim do catálogo, para não mexer na ordem das anteriores). */
export const DISTILLA_V3: ToolDef[] = [
  {
    name: "pedir_briefing_ao_diretor",
    class: "internal_write",
    description:
      "Primeiro passo de todo front-end com o Distilla: pede ao Diretor Grok do projeto que mande o Claude (ou os gerentes já em execução no repositório) absorver o que o Distilla precisa e devolver um briefing estruturado. O Distilla não lê o repositório: ele cria e planeja a partir desse briefing. A resposta volta para esta conversa (ver_conversa_com_agente); com ela, chame invocar_distilla com `briefing` e `diretor`.",
    schema: esquemaBriefing,
    inputSchema: (() => {
      const { $schema: _x, ...r } = z.toJSONSchema(esquemaBriefing, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
      return r;
    })(),
    descrever: (a) => aparar(`Briefing do Distilla pelo ${(a as z.infer<typeof esquemaBriefing>).diretor}: ${(a as z.infer<typeof esquemaBriefing>).missao}`),
    async executar(ctx, a) {
      const x = esquemaBriefing.parse(a);
      const texto = [
        `Pedido do Vega para o Distilla (subagente de front-end). Missão: ${x.missao}`,
        x.projeto || x.repo ? `Projeto: ${x.projeto ?? "-"}; repositório: ${x.repo ?? "-"}.` : "",
        x.gerentes?.length
          ? `Peça aos gerentes que já estão no repositório (${x.gerentes.join(", ")}) que absorvam o que segue.`
          : "Peça ao chat do Claude (ou aos gerentes) que já está no repositório deste projeto que absorva o que segue; se não houver, abra um.",
        `O que absorver:\n${x.absorver.map((i) => `- ${i}`).join("\n")}`,
        FORMATO_DO_BRIEFING,
        "O leitor (CLI do Cursor, worker de navegador, Gemini) já lê o repositório: o briefing traz o EXATO (arquivo, link, caminho, ferramentas, máquinas, workers, regras), não resumo. Devolva o briefing com `a2a responder` nesta conversa. Não execute nada do front-end agora: o Distilla manda o plano em várias frentes depois.",
      ]
        .filter(Boolean)
        .join("\n\n");
      const data = await ctx.painel.escrever(
        "agents/talk",
        { agent: x.diretor, text: comAviso(texto, 12_000), intent: "message", thread_id: ctx.threadId },
        `${ctx.threadId}:${ctx.toolUseId}`,
      );
      return { data, origem: "pedir_briefing_ao_diretor", resumo: `briefing pedido ao ${x.diretor}` };
    },
  },
];
