// C4: área "Proposta" do CRM. O Vega lê a versão pedida na gaveta do negócio (campos, execuções principais, entradas e
// o contexto do cliente) e entrega o conteúdo: o gerador (`propostas/gerar.mjs`, modelo SINTETICA com marca d'água e
// fontes embutidas) monta o .docx aqui, e a painel-api grava .docx e Google Doc na pasta "02 Contratos e propostas" do
// cliente, fecha a versão e registra a atividade. Método: docs/comercial/propostas-e-contratos.md. Nada vai ao cliente.
import { z } from "zod";
import { gerarDocx } from "../../propostas/gerar.mjs";
import { ErroDeFerramenta, type ToolDef, type ToolOutput } from "./tipos.ts";

function inputSchema(schema: z.ZodObject): Record<string, unknown> {
  const { $schema: _d, ...resto } = z.toJSONSchema(schema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
  return resto;
}

function ferramenta<S extends z.ZodObject>(spec: {
  name: string;
  class: "read" | "internal_write";
  description: string;
  schema: S;
  descrever(a: z.infer<S>): string;
  executar(ctx: Parameters<NonNullable<ToolDef["executar"]>>[0], a: z.infer<S>): Promise<ToolOutput>;
}): ToolDef {
  return {
    name: spec.name,
    class: spec.class,
    description: spec.description,
    schema: spec.schema,
    inputSchema: inputSchema(spec.schema),
    descrever: (a) => spec.descrever(a as z.infer<S>),
    executar: (ctx, a) => spec.executar(ctx, spec.schema.parse(a)),
  };
}

const t = (n: number) => z.string().max(n);
const versaoId = z.uuid().describe("id da versão da proposta (vem no pedido da área Proposta)");

/**
 * O esquema do conteúdo. `estrito` (ferramenta do Vega): limites de tamanho e chave a mais é erro, para o modelo corrigir.
 * Tolerante (conteúdo que a frota entrega por RPC, sem passar pelo modelo): chave a mais é ignorada e o tamanho não corta,
 * para não perder uma proposta inteira por causa de um texto comprido; o formato (tipos e campos obrigatórios) continua valendo.
 */
function criarEsquema(estrito: boolean) {
  const O = (estrito ? z.strictObject : z.object) as typeof z.strictObject;
  const t = (n: number) => (estrito ? z.string().max(n) : z.string());
  const lista = (n: number, m = 12) => (estrito ? z.array(t(n)).max(m) : z.array(z.string()));
  return O({
  titulo: t(160).describe("nome da solução em uma linha (vira o título do documento e do arquivo)"),
  para: t(200).optional().describe('proposta: "Empresa · A/C contato"; sem isso usa o nome do cliente e [[contato]]'),
  data: t(40).optional().describe("dd/mm/aaaa (proposta) ou [[data da assinatura]] (contrato)"),
  validade: t(40).optional().describe('proposta: "15 dias" (padrão do método) ou "30 dias" para projeto'),
  resumo: t(500).optional().describe("proposta: a frase do destaque, com o problema e o resultado"),
  problema: lista(700, 3).optional().describe('proposta: 1 parágrafo (no máximo 2) para "O que resolvemos"'),
  frentes: z
    .array(O({ nome: t(160), itens: lista(400, 6) }))
    .min(1)
    .max(6)
    .describe("as execuções principais do escopo, cada uma com o que entrega (proposta: O que está incluso; contrato: Anexo I)"),
  cronograma: z
    .array(O({ etapa: t(120), quando: t(80), entrega: t(240) }))
    .max(8)
    .optional()
    .describe("fase ou prazo de cada execução; omita se não houver"),
  precos: z
    .array(O({ item: t(120), cobre: t(240), valor: t(80) }))
    .max(8)
    .describe("tabela de preço: implantação, mensalidade, tokens, terceiros, mídia; estimativa em ~~texto~~"),
  total: O({ rotulo: t(120), valor: t(80) }).optional().describe('ex.: "Primeiro mês" e o valor; omita se for faixa ou se não somar'),
  condicoes: z
    .array(O({ rotulo: t(40), texto: t(400) }))
    .max(6)
    .optional()
    .describe("proposta: Pagamento, Vigência, Início, Reajuste (e Formalização se preciso)"),
  fora: lista(300, 6).optional().describe("fora do escopo / exclusões"),
  precisamos: lista(300, 6).optional().describe("proposta: o que precisamos do cliente"),
  aceite: t(400).optional(),
  assinatura_cliente: z
    .strictObject({ nome: t(200), linha2: t(120).optional(), linha3: t(120).optional() })
    .optional()
    .describe("razão social, CNPJ e representante; sem isso usa o cadastro do cliente"),
  contratante: z
    .strictObject({ nome: t(200), cnpj: t(120).optional(), sede: t(300).optional(), representante: t(300).optional() })
    .optional()
    .describe("contrato: qualificação do cliente; sem isso usa a razão social e o CNPJ do cadastro"),
  condicoes_contrato: z
    .strictObject({
      objeto: t(500), implantacao: t(200), mensalidade: t(200), variaveis: t(300), vigencia: t(300), vigencia_curta: t(60),
      minimo: t(120), pagamento: t(300), reajuste: t(200), preco_texto: t(500), pagamento_clausula: t(500),
      vigencia_clausula: t(500), minimo_clausula: t(600), prazo_aprovacao: t(80), reunioes: t(120),
    })
    .partial()
    .optional()
    .describe("contrato: quadro-resumo e cláusulas de preço, pagamento, vigência e mínimo (objeto em minúscula, completa a frase 'serviços de …')"),
  considerandos: lista(500, 6).optional().describe("contrato"),
  objetivo: t(700).optional().describe("contrato: objetivo do Anexo I"),
  responsaveis: z
    .array(O({ rotulo: t(60), texto: t(300) }))
    .max(4)
    .optional()
    .describe("contrato: responsáveis pela CONTRATANTE e pela CONTRATADA"),
});
}
const esquemaConteudo = criarEsquema(true);
const esquemaTolerante = criarEsquema(false);
type Conteudo = z.infer<typeof esquemaConteudo>;

interface Pacote {
  current?: { kind?: string; number?: string; version?: number };
  client?: { name?: string; legal_name?: string | null; cnpj?: string | null };
  deal?: { decision_maker?: string | null };
}

/** Só as chaves com valor: o modelo usa o padrão (com [[campos]]) onde não veio nada. */
function semVazios(o: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
}

/** Conteúdo do Vega → dados do gerador (formato de propostas/modelos.mjs). */
export function paraOModelo(c: Conteudo, p: Pacote): { tipo: "proposta" | "contrato"; dados: Record<string, unknown> } {
  const contrato = p.current?.kind === "contrato";
  const numero = p.current?.number ?? "[[SIN-?-AAAA-NNN]]";
  const nome = p.client?.legal_name || p.client?.name || "[[Razão social do cliente]]";
  const cnpj = p.client?.cnpj || "[[00.000.000/0000-00]]";
  const comum = {
    numero,
    rascunho: true,
    docTitle: `RASCUNHO — ${contrato ? "Contrato" : "Proposta"} ${p.client?.name ?? ""} (${numero} v${p.current?.version ?? 1})`,
    titulo: c.titulo,
    // o modelo já numera as frentes: tira um "1." ou "2)" que venha no começo do nome
    frentes: c.frentes.map((f) => ({ ...f, nome: f.nome.replace(/^\s*\d+\s*[.)\-–]\s*/, "") })),
    cronograma: c.cronograma?.length ? c.cronograma.map((l) => [l.etapa, l.quando, l.entrega]) : null,
    precos: c.precos.map((l) => [l.item, l.cobre, l.valor]),
    total: c.total ? [c.total.rotulo, c.total.valor] : null,
    fora: c.fora,
  };
  if (!contrato) {
    return {
      tipo: "proposta",
      dados: semVazios({
        ...comum,
        para: c.para ?? `${p.client?.name ?? "[[Empresa]]"} · A/C [[contato]]`,
        data: c.data,
        validade: c.validade ?? "15 dias",
        resumo: c.resumo,
        problema: c.problema,
        condicoes: c.condicoes?.map((x) => [x.rotulo, x.texto]),
        precisamos: c.precisamos,
        aceite: c.aceite,
        assinaCliente: c.assinatura_cliente
          ? [c.assinatura_cliente.nome, c.assinatura_cliente.linha2, c.assinatura_cliente.linha3]
          : [nome, `CNPJ ${cnpj}`, p.deal?.decision_maker || "[[Nome e cargo]]"],
      }),
    };
  }
  const k = c.condicoes_contrato ?? {};
  return {
    tipo: "contrato",
    dados: semVazios({
      ...comum,
      data: c.data,
      contratante: {
        nome: c.contratante?.nome ?? nome,
        cnpj: c.contratante?.cnpj ?? cnpj,
        sede: c.contratante?.sede ?? "[[endereço completo, cidade/UF, CEP]]",
        rep: c.contratante?.representante ?? (p.deal?.decision_maker ? `${p.deal.decision_maker} [[cargo e CPF]]` : "[[nome, cargo e CPF do representante]]"),
      },
      r: semVazios({
        objeto: k.objeto, implantacao: k.implantacao, mensalidade: k.mensalidade, variaveis: k.variaveis, vigencia: k.vigencia,
        vigenciaCurta: k.vigencia_curta, minimo: k.minimo, pagamento: k.pagamento, reajuste: k.reajuste, precoTexto: k.preco_texto,
        pagamentoClausula: k.pagamento_clausula, vigenciaClausula: k.vigencia_clausula, minimoClausula: k.minimo_clausula,
        prazoAprovacao: k.prazo_aprovacao, reunioes: k.reunioes,
      }),
      considerandos: c.considerandos,
      objetivo: c.objetivo,
      responsaveis: c.responsaveis?.map((x) => [x.rotulo, x.texto]),
    }),
  };
}

export class ConteudoInvalido extends Error {}

/**
 * Monta o .docx do conteúdo entregue pela frota (ou pelo Vega): valida o formato (tolerante), aplica os padrões do cadastro
 * e gera o documento no modelo da marca. Código puro, sem IA: é o que a rota `/v1/propostas/docx` chama a cada entrega.
 */
export async function montarDocx(conteudo: unknown, pacote: Pacote): Promise<{ docx: Buffer; titulo: string }> {
  const r = esquemaTolerante.safeParse(conteudo);
  if (!r.success) {
    const itens = r.error.issues.slice(0, 6).map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`);
    throw new ConteudoInvalido(`O conteúdo entregue não está no formato esperado. Corrija e entregue de novo: ${itens.join("; ")}`);
  }
  const { tipo, dados } = paraOModelo(r.data as Conteudo, pacote);
  return { docx: await gerarDocx(tipo, dados), titulo: r.data.titulo };
}

export const PROPOSTAS: ToolDef[] = [
  ferramenta({
    name: "ver_proposta",
    class: "read",
    description:
      "Abre uma versão de proposta pedida na área Proposta do CRM: `current` (número SIN-P/C, versão, tipo facilitada ou contrato, campos preenchidos com as execuções principais do escopo, entradas extras: texto, áudio já transcrito e documentos), o negócio (dores, oferta, ticket combinado e de referência, quem decide), o cliente (contexto, pesquisa, escopo, razão social, CNPJ, contatos, `drive_folder_id`) e as versões anteriores com o conteúdo de cada uma.",
    schema: z.strictObject({ version_id: versaoId }),
    descrever: () => "Abrindo a proposta pedida no CRM",
    async executar(ctx, a) {
      const data = await ctx.painel.ler(`crm/proposals/${a.version_id}`);
      const n = (data as Pacote).current;
      return { data, origem: `ver_proposta:${a.version_id}`, resumo: `${n?.number ?? "proposta"} v${n?.version ?? "?"} (${n?.kind ?? "?"})` };
    },
  }),
  ferramenta({
    name: "gerar_proposta",
    class: "internal_write",
    description:
      "Entrega a proposta montada: gera o .docx no modelo da SINTETICA (facilitada ou contrato, conforme a versão; marca d'água, capa no contrato, fontes da marca), salva .docx e Google Doc na pasta \"02 Contratos e propostas\" do cliente com \"RASCUNHO\" no nome, fecha a versão e registra a atividade no CRM. Nada é enviado ao cliente. Texto aceita **negrito**, ~~estimativa~~ (valor não combinado) e [[campo a preencher]]. Se não der para montar, mande só `erro` com o motivo.",
    schema: z.strictObject({
      version_id: versaoId,
      conteudo: esquemaConteudo.optional(),
      resumo: t(600).optional().describe("2 a 4 linhas para a atividade do CRM: o que entrou, o que ficou estimado ou a preencher"),
      erro: t(1000).optional().describe("só quando não for possível montar: o que faltou"),
    }),
    descrever: (a) => (a.erro ? "Marcando a proposta com erro" : `Gerando a proposta${a.conteudo ? `: ${a.conteudo.titulo}` : ""}`),
    async executar(ctx, a) {
      const chave = `${ctx.threadId}:${ctx.toolUseId}`;
      if (a.erro) {
        const data = await ctx.painel.escrever(`crm/proposals/${a.version_id}/fail`, { error: a.erro }, chave);
        return { data, origem: `gerar_proposta:${a.version_id}`, resumo: "proposta marcada com erro" };
      }
      if (!a.conteudo) throw new ErroDeFerramenta("Mande `conteudo` (a proposta montada) ou `erro` (o motivo de não montar).");
      const pacote = (await ctx.painel.ler(`crm/proposals/${a.version_id}`)) as Pacote;
      const { tipo, dados } = paraOModelo(a.conteudo, pacote);
      const docx = await gerarDocx(tipo, dados);
      const data = await ctx.painel.escrever(
        `crm/proposals/${a.version_id}/document`,
        { docx_base64: docx.toString("base64"), title: a.conteudo.titulo, summary: a.resumo ?? "", content: a.conteudo },
        chave,
      );
      const r = data as { number?: string; version?: number; gdoc_url?: string };
      return { data, origem: `gerar_proposta:${a.version_id}`, resumo: `${r.number ?? ""} v${r.version ?? ""} no Drive: ${r.gdoc_url ?? ""}` };
    },
  }),
];
