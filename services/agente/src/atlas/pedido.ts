// O contrato da camada 1 (Atlas) com a camada 2 (VEGA e Edwin gerenciados na Claude Platform): o pedido estruturado que
// chega pela ferramenta MCP `pedir_ao_atlas` e a resposta que volta. O Atlas é o agente do painel de sempre (mesmo laço,
// mesmas ferramentas), aqui atendendo um agente em vez de uma pessoa na tela.
import { z } from "zod";

export const INTENCOES = ["ler_repositorio", "consultar_dados", "executar_no_painel", "delegar_a_agente", "outro"] as const;
export const AGENTES_SUGERIDOS = ["nenhum", "edwin", "spider", "distilla", "vega-retro", "frota"] as const;
/** Quem pede ao Atlas: os agentes gerenciados da camada 2 (a Distilla e o Spider gerenciados entraram em 03/11). */
export const ORIGENS = ["vega", "edwin", "distilla", "spider"] as const;
const NOME_DA_ORIGEM: Record<(typeof ORIGENS)[number], string> = { vega: "o VEGA", edwin: "o Edwin", distilla: "a Distilla", spider: "o Spider" };
export const STATUS = ["feito", "enfileirado", "precisa_confirmacao", "erro"] as const;

export const esquemaPedido = z.object({
  intencao: z.enum(INTENCOES),
  pedido: z.string().min(1).max(20_000),
  alvo: z
    .object({
      projeto: z.string().max(120).optional(),
      repositorio: z.string().max(200).optional(),
      caminhos: z.array(z.string().max(300)).max(40).optional(),
      tela_ou_tabela: z.string().max(200).optional(),
      cliente: z.string().max(120).optional(),
    })
    .optional(),
  agente_sugerido: z.enum(AGENTES_SUGERIDOS).optional(),
  retorno_esperado: z.string().min(1).max(500),
  precisa_confirmacao_humana: z.boolean().optional(),
  origem: z.enum(ORIGENS).optional(),
  conversa_do_atlas: z.uuid().optional(),
});
export type PedidoAoAtlas = z.infer<typeof esquemaPedido>;

/** JSON Schema do pedido para o `tools/list` do MCP (escrito à mão: é o que o agente gerenciado lê). */
export const SCHEMA_DO_PEDIDO = {
  type: "object",
  properties: {
    intencao: { type: "string", enum: [...INTENCOES] },
    pedido: { type: "string", description: "uma ou duas frases com exatamente o que é preciso; para executar, os dados completos (projeto, cliente, título, texto)" },
    alvo: {
      type: "object",
      properties: {
        projeto: { type: "string" },
        repositorio: { type: "string" },
        caminhos: { type: "array", items: { type: "string" } },
        tela_ou_tabela: { type: "string" },
        cliente: { type: "string" },
      },
    },
    agente_sugerido: { type: "string", enum: [...AGENTES_SUGERIDOS], description: "só sugestão; quem escolhe é o Atlas" },
    retorno_esperado: { type: "string", description: "o formato do que deve voltar" },
    precisa_confirmacao_humana: { type: "boolean", description: "true = ainda falta o OK da pessoa: o Atlas devolve o que faria, sem gravar" },
    origem: { type: "string", enum: [...ORIGENS], description: "quem está pedindo" },
    conversa_do_atlas: { type: "string", description: "id da conversa do Atlas devolvido antes (atlas.conversa), para continuar o mesmo assunto com o contexto" },
  },
  required: ["intencao", "pedido", "retorno_esperado"],
} as const;

export interface RespostaDoAtlas {
  status: (typeof STATUS)[number];
  agente_escolhido: string;
  por_que: string;
  resultado: string;
  ponteiros: string[];
}

/** O texto que entra no laço como mensagem: o pedido em JSON e como responder. Fixo, para o cache seguir o mesmo. */
export function textoDoPedido(p: PedidoAoAtlas): string {
  const { conversa_do_atlas: _c, ...corpo } = p;
  return `<pedido_da_camada_2 origem="${p.origem ?? "vega"}">
${JSON.stringify(corpo, null, 2)}
</pedido_da_camada_2>

Você está atuando como o Atlas, a camada 1 da Sintetica: este pedido vem de um agente gerenciado da Claude Platform (${NOME_DA_ORIGEM[p.origem ?? "vega"]}), não de uma pessoa na tela. Resolva com as suas ferramentas do painel, do jeito de sempre (repositório pelo Cursor e pelos MDs, banco, tarefas, CRM, clientes, frota, fila da VPS, Edwin, Drive), e faça só o que o pedido pede.
- Ferramenta do painel para cada coisa (as que não estão carregadas, ache pelo nome na busca de ferramentas): tarefas e demandas = classificar_e_organizar (create_task; update_task, inclusive status canceled para cancelar); CRM = registrar_atividade_cliente (nota, com deleted para apagar), gravar_negocio_crm, ver_cliente, ver_crm; fila da VPS = pedir_a_vps (programa da VPS, como ffmpeg, rclone, docker, psql ou um script do repositório: agente atlas, tipo comando, o prompt é o comando bash; Claude Code ou CLI do Cursor da VPS: agente atlas com o tipo de leitura, plano ou código; se precisar da saída para responder, ver_pedido_na_vps com o id e esperar_s; se não, devolva enfileirado com o id, que a camada 2 acompanha); frota = pedir_ao_bot_central, falar_com_agente; Edwin = edwin_ver_pedido, edwin_gravar_blocos, edwin_etapa; repositório = ler_md_repositorio, ler_arquivo_repo, repo_pelo_cursor. O terminal fica para o que nenhuma ferramenta do painel faz.
- Se precisa_confirmacao_humana for true e o pedido gravar, enviar ou apagar algo, não execute: diga exatamente o que faria (ferramenta e dados).
- Nunca afirme o que não viu numa ferramenta; se uma ferramenta falhar, diga que falhou e o erro.
- Termine com um único bloco \`\`\`json com {"status": "feito" | "enfileirado" | "precisa_confirmacao" | "erro", "agente_escolhido": "atlas" | "edwin" | "spider" | "distilla" | "vega-retro" | "frota", "por_que": "...", "resultado": "o exato: ids, valores, caminhos, sem enfeite", "ponteiros": ["..."]}.`;
}

/** Lê o último bloco ```json da resposta. Sem bloco válido, devolve o texto inteiro como resultado. */
export function lerResposta(texto: string, padrao: RespostaDoAtlas["status"]): RespostaDoAtlas {
  const blocos = [...texto.matchAll(/```json\s*([\s\S]*?)```/g)];
  const ultimo = blocos.at(-1)?.[1];
  if (ultimo) {
    try {
      const j = JSON.parse(ultimo) as Partial<RespostaDoAtlas>;
      if (j && typeof j === "object" && STATUS.includes(j.status as RespostaDoAtlas["status"])) {
        return {
          status: j.status as RespostaDoAtlas["status"],
          agente_escolhido: String(j.agente_escolhido ?? "atlas"),
          por_que: String(j.por_que ?? ""),
          resultado: String(j.resultado ?? ""),
          ponteiros: Array.isArray(j.ponteiros) ? j.ponteiros.map(String) : [],
        };
      }
    } catch {
      /* bloco inválido: cai no texto */
    }
  }
  return { status: padrao, agente_escolhido: "atlas", por_que: "", resultado: texto.trim().slice(0, 8000), ponteiros: [] };
}
