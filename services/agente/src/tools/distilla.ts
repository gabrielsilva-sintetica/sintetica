// D3: o Distilla, subagente de front-end do Vega. `invocar_distilla` roda o laço dele (src/distilla/laco.ts) dentro do
// turno do Vega, com o contexto que o Vega passar; `atribuir_distilla` marca os projetos em que ele entra sozinho.
// Método: agentes/distilla/DISTILLA.md. Registradas no fim do CATALOGO (a ordem das anteriores não muda).
import { z } from "zod";
import { COLECAO_DE_ATRIBUICOES, COLECAO_DE_EXECUCOES } from "../distilla/nomes.ts";
import { ErroDeFerramenta, type ToolDef } from "./tipos.ts";

const slug = z.string().regex(/^[a-z0-9][a-z0-9._-]{0,62}$/, "slug em minúsculas");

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
});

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
      "Chama o Distilla, o seu subagente de front-end (método em agentes/distilla/DISTILLA.md). Use SEMPRE que houver front-end: no começo (modo plano), no FIM DE TODA EXECUÇÃO de front-end, de qualquer agente (modo polimento, 5 rodadas: estrutura, responsividade, componentes e peças, movimento e som, acabamento) e em dúvidas de front (consulta). " +
      "Ele busca no próprio repositório de front-end e no do projeto e devolve, por rodada, achados, mudanças com caminho, peças a gerar com o prompt no mini prompt-lens, despachos com a ordem (GPT, Antigravity, Grok, Claude Code, Cursor) e testes. Você despacha o que ele pedir. Passe o contexto que ele precisa (ele não tem a sua BASE). Ele aparece no chat como subagente; a execução fica gravada em distilla-execucoes.",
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
      if (!ctx.invocarDistilla) throw new ErroDeFerramenta("O Distilla não está carregado neste servidor (falta a BASE dele: npm run base:build).");
      const r = await ctx.invocarDistilla({
        modo: x.modo,
        missao: x.missao,
        contexto: x.contexto,
        projeto: x.projeto,
        repo: x.repo,
        caminhos: x.caminhos,
        rodadas: x.rodadas,
      });
      return {
        data: r,
        origem: `invocar_distilla:${x.modo}`,
        resumo: aparar(`Distilla: ${r.resumo}`, 160),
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
