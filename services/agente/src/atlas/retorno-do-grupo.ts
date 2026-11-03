// Retorno de um grupo de Grok Bots (pedido do Gabriel, 03/11/2026): quando a conta de um grupo que estava sem créditos renova
// (hoje a grok-1, "renova dia 5"; `ai_accounts.limit_resets_at`), o Atlas, em código e sem modelo:
//   E1  manda a cada bot do grupo antigo, pela CLI `a2a` que ele já tem (comando na fila: `talk_to_agent`), a atualização com o
//       programa novo (CLI 1.17, ouvinte que também envia, --so-local) e o fluxo novo, com os MDs e o prompt dele;
//   E2  quando o Grok Machine do grupo confirma a E1, pede a ele que confira os webhooks das rotinas dos centrais e envie ao cofre
//       (`a2a acesso gravar`) o que mudou ou faltar (URL e chave), "se necessário": o que já está no cofre e foi mantido não se repete;
//   fim confere o cofre (só rótulo e data, nunca o valor), marca a conta de volta como `active`, fecha o registro da tarefa;
//   urgente se ficar algum passo manual do Gabriel (grupo sem confirmar, webhook sem chave visível), o Atlas grava uma notificação
//       URGENTE com os passos exatos (`painel.notificacoes`, tela /notificacoes) e a resolve sozinho quando a condição some.
// Cada etapa fica em `atlas_auditoria` (`retorno_grupo_*`, alvo = `<conta>@<renovação>`): a rotina roda de 5 em 5 minutos e é
// idempotente. Antes da data de renovação não faz nada. O grupo ativo (para onde a troca de contas mandou o trabalho) não muda.
import { auditar, atualizarRegistro, marcarFinalizada } from "./registro-de-tarefas.ts";
import { chamar, type Banco } from "./banco.ts";

export const ESPERA_ACK_H = 3;
export const ESPERA_WEBHOOK_H = 2;
const LIMITE_DO_TEXTO = 11_500; // talk_to_agent aceita até 12000 caracteres
const PROJETO = "painel-a2a";
const ROTULO_WEBHOOK = "webhook-ciclo-";
export const CENTRAIS = ["machine", "task_giver", "vega_chat", "vega_retro"];

export interface BotDoGrupo {
  slug: string;
  role?: string | null;
  account_label?: string | null;
  external_ref?: string | null;
  metadata?: { grupo?: string } | null;
}
interface Conta {
  label: string;
  provider: string;
  state: string;
  limit_resets_at?: string | null;
}
interface ContaAtiva {
  camada: string;
  provider: string;
  conta_ativa: string;
  grupo_ativo?: string | null;
}
interface LinhaDeAuditoria {
  quando: string;
  acao: string;
  alvo: string | null;
  detalhes: Record<string, unknown> | null;
}
interface EstadoDoComando {
  id: string;
  agente: string;
  estado: string;
  confirmado_em?: string | null;
  terminado_em?: string | null;
  resultado?: Record<string, unknown> | null;
}
interface Rotulo {
  rotulo: string;
  atualizado_em: string;
}

export interface DepsDoRetorno {
  banco: Banco;
  /** Lê um MD do repositório pelo espelho do painel; null se não existir. */
  lerMd(caminho: string): Promise<string | null>;
  agora?: () => Date;
  /** Só monta e devolve as mensagens (nada é enviado, gravado ou notificado). */
  seco?: boolean;
}

export type EtapaDoRetorno = "aguardando_renovacao" | "e1_enviada" | "e2_enviada" | "concluida";
export interface ResultadoDoRetorno {
  conta: string;
  grupo: string;
  run: string;
  etapa: EtapaDoRetorno;
  acoes: string[];
  notificacoes: string[];
  mensagens: { slug: string; texto: string }[];
}

const PROMPT_DO_PAPEL: Record<string, string> = {
  machine: "agentes/grokbot/frota/01_PROMPT_GROK_MACHINE.md",
  task_giver: "agentes/grokbot/frota/02_PROMPT_TASK_GIVER.md",
  vega_chat: "agentes/grokbot/frota/03_PROMPT_VEGA_CHAT.md",
  vega_retro: "agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md",
};
const MDS_DE_TODOS = [
  "agentes/grokbot/frota/00_METODO_DA_FROTA.md",
  "agentes/grokbot/frota/07_ROTINA_DIARIA_DE_MEMORIAS.md",
  "agentes/grokbot/cli/README.md",
  "docs/integracoes/registro-de-tarefas-e-troca-de-contas.md",
  "docs/ambiente/MAPA_DAS_CONEXOES.md",
  "processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md",
];
const MD_SO_DA_MACHINE = "agentes/grokbot/frota/06_LOGINS_DA_MAQUINA.md";

const aparar = (t: string, n: number) => (t.length > n ? `${t.slice(0, n)}\n[…cortado: o texto inteiro está no arquivo, depois do git pull]` : t);
const dataBr = (iso: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
const horas = (de: string, ate: Date) => (ate.getTime() - Date.parse(de)) / 3_600_000;

/** Lista dos MDs que o bot deve ler e quais o espelho tem. */
export function mdsDoBot(bot: BotDoGrupo): string[] {
  return [...MDS_DE_TODOS, ...(bot.role === "machine" ? [MD_SO_DA_MACHINE] : []), ...(bot.role && PROMPT_DO_PAPEL[bot.role] ? [PROMPT_DO_PAPEL[bot.role]!] : [])];
}

/** Puro: o texto da atualização (E1) que um bot do grupo antigo recebe. `promptDoBot` entra inteiro só se couber. */
export function montarAtualizacao(bot: BotDoGrupo, ctx: { conta: string; grupo: string; renovada_em: string; bots: BotDoGrupo[]; mdsAusentes: string[]; promptDoBot?: string | null }): string {
  const central = !!bot.role && CENTRAIS.includes(bot.role);
  const machine = bot.role === "machine";
  const partes = [
    `ATUALIZAÇÃO DO GRUPO ${ctx.grupo.toUpperCase()} (enviada pelo Atlas). A conta ${ctx.conta} renovou em ${dataBr(ctx.renovada_em)} e o grupo ${ctx.grupo} volta a poder trabalhar. Desde 01/11 o fluxo mudou: o programa novo (CLI a2a 1.17, o ouvinte) também ENVIA ao Supabase o que você solta com --so-local, então você não gasta passo (nem crédito) com a rede. Você é ${bot.slug}${bot.role ? ` (${bot.role})` : ""}. Faça tudo nesta ordem, sem esperar aprovação, e confirme no fim.`,
    `1) CLI: no clone de gabrielsilva-sintetica/sintetica rode git pull --ff-only; depois cd agentes/grokbot/cli && npm install && npm link. A versão (a2a versao) tem de ser igual à de node -p "require('./package.json').version" nessa pasta (1.17.x). Confira com a2a projeto listar e a2a frota --bot ${bot.slug}.`,
    `2) Leia, nesta ordem (o git pull já trouxe todos): ${mdsDoBot(bot).map((m) => `${m}${ctx.mdsAusentes.includes(m) ? " (o Atlas não achou no espelho: leia pelo clone)" : ""}`).join("; ")}.`,
    `3) Fluxo novo: toda escrita termina com --so-local (evento, progresso, ack, responder, registro, andamento, bot agente upsert); o a2a ouvinte entrega ao Supabase em até 5 s, sem duplicar e reenviando se a rede cair. A CLI direta fica para ligar bots (registrar, bot registrar, acesso) e para ler. Você é gestor inteligente: manda as execuções aos programas e depois só OBSERVA. Registre cada tarefa em andamento (registro_tarefas) com o link do chat de cada Worker, o MD de continuidade e a branch.`,
    central
      ? `4) Rotinas: só a diária "Memórias diárias ${bot.slug}" (uma vez por dia, como frota/07) e a de 5 minutos "Observação ${bot.slug}" SÓ enquanto você estiver ativo, com o gatilho de webhook LIGADO. Se já existir a "Ciclo A2A ${bot.slug}", atualize-a no lugar em vez de apagar ou recriar (recriar muda a URL e a chave do webhook; se recriar, ligue o webhook na nova e diga no ack). Não crie outras rotinas.`
      : `4) Rotinas: só a diária "Memórias diárias ${bot.slug}"; sem rotina de 5 minutos (bot de tarefa ou de teste não tem).`,
    ...(machine
      ? [
          `5) Ouvinte: a2a ouvinte estado. Se já houver um ouvinte ligado nesta máquina (ou na VM do grupo secundário, que escuta a fila de todos os Grok Bots), não ligue outro; se não houver, a2a ouvinte ligar e confirme com a2a ouvinte estado (fila_ok true).`,
          `6) Prompts no Grok: na conta ${ctx.conta}, atualize as instruções de cada bot do grupo com o conteúdo ATUAL dos arquivos (depois do git pull): ${ctx.bots.filter((b) => b.role && PROMPT_DO_PAPEL[b.role]).map((b) => `${b.slug} <- ${PROMPT_DO_PAPEL[b.role!]}`).join("; ")}. Cole o texto do arquivo inteiro, sem resumir.`,
        ]
      : []),
    `${machine ? "7" : "5"}) Confirmação: rode a2a comandos, pegue o id deste comando e responda com a2a ack <id> --status done --result '{"slug":"${bot.slug}","cli":"<a2a versao>","rotinas":"<as que existem agora>","observacoes":"<o que não deu certo, se houver>"}'. Se algo exigir senha de administrador, 2FA ou o .env (campo protegido), pare só nesse item e diga o comando exato no ack.`,
  ];
  const fixo = partes.join("\n\n");
  const folga = LIMITE_DO_TEXTO - fixo.length - 160;
  const prompt = ctx.promptDoBot && folga > 800 ? `\n\nSEU PROMPT ATUAL (${bot.role && PROMPT_DO_PAPEL[bot.role]}):\n${aparar(ctx.promptDoBot, folga)}` : "";
  return aparar(`${fixo}${prompt}`, LIMITE_DO_TEXTO);
}

/** Puro: o pedido de webhooks (E2) ao Grok Machine do grupo. `faltando` = centrais sem rótulo no cofre. */
export function montarPedidoDeWebhooks(machine: BotDoGrupo, centrais: BotDoGrupo[], faltando: string[], conta: string): string {
  const lista = centrais.map((b) => `${b.slug} (${faltando.includes(b.slug) ? "FALTA no cofre" : "já está no cofre"})`).join("; ");
  return [
    `WEBHOOKS DAS ROTINAS (Atlas, segunda etapa da atualização do grupo ${conta}). Para cada bot central abaixo, abra a rotina dele no Grok ("Observação <slug>" ou, se ainda existir, "Ciclo A2A <slug>") e confira que o gatilho de webhook está LIGADO: ${lista}.`,
    `Só é preciso enviar de novo URL e chave se a rotina foi recriada, se o webhook estava desligado ou se o cofre não tem o rótulo. Para cada um que precisar: a2a acesso gravar --rotulo webhook-ciclo-<slug> --servico "Grok rotina" --url <URL do gatilho> --senha <chave do remetente> (acrescente --login <nome do cabeçalho> se a chave não for Authorization: Bearer). NÃO cole a chave em chat, log ou resposta.`,
    `Esta é uma ordem nova do Gabriel e vale sobre o trecho do seu prompt que diz que URL e chave do webhook não passam por você: se você CONSEGUE ver a chave na tela da rotina, envie-a ao cofre como acima. Se a tela a guarda mascarada e você não consegue lê-la, não invente: diga "sem_chave" para aquele bot. O Atlas então avisa o Gabriel com os passos exatos.`,
    `Responda com a2a ack <id deste comando> --status done --result '{"webhooks":{"<slug>":"mantido|enviado|sem_chave"}}' (um item por bot central: ${centrais.map((b) => b.slug).join(", ")}).`,
  ].join("\n\n");
}

export interface PendenciaDeWebhook {
  slug: string;
  motivo: "sem_chave" | "nao_chegou_ao_cofre" | "falta_no_cofre";
}

/** Puro: depois do pedido (E2), quais centrais ainda dependem de uma ação manual. */
export function pendenciasDeWebhook(centrais: string[], e2: { quando: string; faltavam: string[] }, rotulos: Rotulo[], resposta: Record<string, string> | null): PendenciaDeWebhook[] {
  const doCofre = new Map(rotulos.map((r) => [r.rotulo, r.atualizado_em]));
  const fora: PendenciaDeWebhook[] = [];
  for (const slug of centrais) {
    const no = doCofre.get(`${ROTULO_WEBHOOK}${slug}`);
    const disse = resposta?.[slug];
    const fresco = no !== undefined && Date.parse(no) >= Date.parse(e2.quando);
    if (fresco) continue; // chegou ao cofre depois do pedido (pelo Grok ou pelo Gabriel): resolvido, seja qual for a resposta
    if (disse === "sem_chave") fora.push({ slug, motivo: "sem_chave" });
    else if (disse === "enviado") fora.push({ slug, motivo: "nao_chegou_ao_cofre" });
    else if (no === undefined) fora.push({ slug, motivo: "falta_no_cofre" });
  }
  return fora;
}

const confirmou = (c: EstadoDoComando | undefined) => !!c && (!!c.confirmado_em || c.estado === "acked" || c.estado === "done");

function passosDeAck(conta: string, grupo: string, bots: BotDoGrupo[], sem: string[]): string[] {
  return [
    `Confira em grok.com, logado na conta ${conta}, se os créditos voltaram (a renovação é aproximada). Se não voltaram, o grupo ${grupo} continua parado e o secundário segue valendo: nada se perde, o Atlas tenta de novo quando você marcar a conta como ativa.`,
    `Se voltaram: abra o chat de cada bot que não confirmou (${sem.join(", ")}; o link está em painel.agents.external_ref e na tela Agentes) e mande "rode a2a comandos e execute o comando do Atlas".`,
    `Se o bot pedir o .env (campo protegido do Grok), só você anexa: ~/.sintetica/grok-bots/.env.<slug>. Se pedir 2FA ou senha, só você digita.`,
    ...bots.filter((b) => sem.includes(b.slug) && b.external_ref).map((b) => `${b.slug}: ${b.external_ref}`),
  ];
}
function passosDeWebhook(pend: PendenciaDeWebhook[]): string[] {
  return [
    ...pend.map((p) => `${p.slug}: ${p.motivo === "sem_chave" ? "o Grok não consegue ler a chave da rotina (campo mascarado)" : p.motivo === "nao_chegou_ao_cofre" ? "o Grok disse que enviou, mas o cofre não recebeu" : "o cofre não tem o webhook"}. Abra a rotina "Observação ${p.slug}" no Grok, ligue o gatilho de webhook (se estiver desligado), copie a URL e a chave e rode: a2a acesso gravar --rotulo webhook-ciclo-${p.slug} --servico "Grok rotina" --url <URL> --senha <chave>.`),
    `Depois de gravar, não precisa avisar ninguém: o Atlas confere o cofre na próxima passada (5 min) e fecha esta notificação.`,
  ];
}

async function notificar(deps: DepsDoRetorno, n: { chave: string; urgencia: "urgente" | "alta" | "normal" | "info"; titulo: string; corpo: string; passos?: string[]; metadata?: Record<string, unknown> }, r: ResultadoDoRetorno) {
  r.notificacoes.push(`${n.urgencia}:${n.chave}`);
  if (deps.seco) return;
  await chamar(deps.banco, "notificacao_criar", { ...n, origem: "atlas", link: "/notificacoes" });
}
async function resolver(deps: DepsDoRetorno, chave: string) {
  if (!deps.seco) await chamar(deps.banco, "notificacao_resolver_chave", { chave, por: "atlas" });
}

/** Uma passada para uma conta renovada. */
async function conduzir(deps: DepsDoRetorno, conta: Conta, grupo: string, bots: BotDoGrupo[]): Promise<ResultadoDoRetorno> {
  const { banco } = deps;
  const agora = (deps.agora ?? (() => new Date()))();
  const run = `${conta.label}@${conta.limit_resets_at}`;
  const r: ResultadoDoRetorno = { conta: conta.label, grupo, run, etapa: "aguardando_renovacao", acoes: [], notificacoes: [], mensagens: [] };
  const auditoria = await chamar<LinhaDeAuditoria[]>(banco, "atlas_auditoria_listar", { alvo: run, acao_prefixo: "retorno_grupo", limit: 50 });
  const de = (acao: string) => auditoria.find((a) => a.acao === acao);
  const e1 = de("retorno_grupo_e1");
  const e2 = de("retorno_grupo_e2");
  const registroId = `retorno-${conta.label}-${String(conta.limit_resets_at).slice(0, 10)}`;
  const centrais = bots.filter((b) => b.role && CENTRAIS.includes(b.role)).sort((a, b) => a.slug.localeCompare(b.slug));
  const machine = bots.find((b) => b.role === "machine");
  // O registro da tarefa e as notificações são acompanhamento: se falharem, a etapa já enviada NÃO se repete (a auditoria é gravada antes).
  const acompanhar = async (rotulo: string, f: () => Promise<unknown>) => {
    if (deps.seco) return;
    try {
      await f();
    } catch (e) {
      r.acoes.push(`${rotulo}: falhou (${e instanceof Error ? e.message.slice(0, 160) : "erro"})`);
    }
  };
  const ponto = (texto: string) => acompanhar("registro", () => atualizarRegistro(banco, registroId, { ultimo_ponto: texto }, deps.agora));

  if (de("retorno_grupo_concluido")) return { ...r, etapa: "concluida" };

  // ---- E1: atualização para todos os bots do grupo
  if (!e1) {
    const ausentes: string[] = [];
    const lidos = new Map<string, string | null>();
    for (const caminho of new Set(bots.flatMap(mdsDoBot))) {
      const t = await deps.lerMd(caminho).catch(() => null);
      lidos.set(caminho, t);
      if (!t) ausentes.push(caminho);
    }
    const pedidos: { slug: string; command_id: string }[] = [];
    for (const bot of bots) {
      const caminhoDoPrompt = bot.role ? PROMPT_DO_PAPEL[bot.role] : undefined;
      const texto = montarAtualizacao(bot, { conta: conta.label, grupo, renovada_em: String(conta.limit_resets_at), bots, mdsAusentes: ausentes, promptDoBot: caminhoDoPrompt ? lidos.get(caminhoDoPrompt) : null });
      r.mensagens.push({ slug: bot.slug, texto });
      if (deps.seco) continue;
      const rr = await chamar<{ command_id?: string; id?: string }>(banco, "talk_to_agent", { agent: bot.slug, text: texto, intent: "message", author: "vega", context: { origem: "atlas", retorno_do_grupo: { conta: conta.label, grupo, run, etapa: "e1" } } });
      pedidos.push({ slug: bot.slug, command_id: String(rr.command_id ?? rr.id ?? "") });
    }
    r.acoes.push(`e1: atualização enviada a ${bots.length} bot(s)`);
    r.etapa = "e1_enviada";
    if (!deps.seco) {
      // primeiro o que impede o reenvio; o resto é acompanhamento e não pode derrubar a etapa
      await auditar(banco, { acao: "retorno_grupo_e1", alvo: run, registros: bots.length, projetos: [PROJETO], detalhes: { pedidos, mds_ausentes: ausentes, bots: bots.map((b) => b.slug) } }, deps.agora);
      await acompanhar("registro", () => chamar(banco, "registro_tarefa_gravar", { id: registroId, projeto: PROJETO, titulo: `Reativação do grupo ${grupo} (${conta.label}) com o programa e o fluxo novos`, camada: "diretor", estado: "em_andamento", conta_label: conta.label, grupo, agente_slug: machine?.slug, ultimo_ponto: "E1: atualização enviada aos bots; aguardando a confirmação do Grok Machine" }));
      await acompanhar("notificacao", () => notificar(deps, { chave: `retorno:${run}:iniciado`, urgencia: "info", titulo: `Atlas começou a reativar o grupo ${grupo} (${conta.label})`, corpo: `A conta renovou em ${dataBr(String(conta.limit_resets_at))}. Enviei a atualização (programa novo e fluxo novo, MDs e prompts) a ${bots.length} bot(s). Próximo passo: o Grok Machine confirmar e conferir os webhooks.` }, r));
    }
    return r;
  }

  // ---- confirmações da E1
  const idsE1 = ((e1.detalhes?.["pedidos"] as { slug: string; command_id: string }[] | undefined) ?? []).filter((p) => p.command_id);
  const estados = idsE1.length ? await chamar<EstadoDoComando[]>(banco, "atlas_comandos_estado", { ids: idsE1.map((p) => p.command_id) }) : [];
  const doBot = (slug: string) => estados.find((e) => e.id === idsE1.find((p) => p.slug === slug)?.command_id);
  const semConfirmar = bots.filter((b) => !confirmou(doBot(b.slug))).map((b) => b.slug);
  const machineConfirmou = machine ? confirmou(doBot(machine.slug)) : false;
  const chaveAck = `retorno:${run}:sem-confirmacao`;

  if (!e2) {
    r.etapa = "e1_enviada";
    if (!machineConfirmou) {
      if (horas(e1.quando, agora) >= ESPERA_ACK_H) {
        await notificar(deps, { chave: chaveAck, urgencia: "urgente", titulo: `Grupo ${grupo} (${conta.label}) não confirmou a atualização`, corpo: `Passaram ${Math.floor(horas(e1.quando, agora))} h desde o envio (${dataBr(e1.quando)}) e o Grok Machine do grupo não confirmou. Sem confirmar: ${semConfirmar.join(", ")}. Pode ser crédito que ainda não voltou, bot sem login ou sem o .env.`, passos: passosDeAck(conta.label, grupo, bots, semConfirmar), metadata: { run } }, r);
      }
      return r;
    }
    await resolver(deps, chaveAck);
    // ---- E2: webhooks, só o que for necessário
    const rotulos = await chamar<Rotulo[]>(banco, "acesso_rotulos", { prefixo: ROTULO_WEBHOOK });
    const faltando = centrais.map((b) => b.slug).filter((s) => !rotulos.some((x) => x.rotulo === `${ROTULO_WEBHOOK}${s}`));
    const texto = montarPedidoDeWebhooks(machine!, centrais, faltando, conta.label);
    r.mensagens.push({ slug: machine!.slug, texto });
    if (!deps.seco) {
      const rr = await chamar<{ command_id?: string; id?: string }>(banco, "talk_to_agent", { agent: machine!.slug, text: texto, intent: "message", author: "vega", context: { origem: "atlas", retorno_do_grupo: { conta: conta.label, grupo, run, etapa: "e2" } } });
      await auditar(banco, { acao: "retorno_grupo_e2", alvo: run, registros: centrais.length, projetos: [PROJETO], detalhes: { pedido: { slug: machine!.slug, command_id: String(rr.command_id ?? rr.id ?? "") }, faltavam: faltando, centrais: centrais.map((b) => b.slug) } }, deps.agora);
      await ponto(`E2: webhooks pedidos ao ${machine!.slug}${faltando.length ? ` (faltavam no cofre: ${faltando.join(", ")})` : " (todos já no cofre; só conferência)"}`);
    }
    r.acoes.push(`e2: pedido de webhooks ao ${machine!.slug}`);
    r.etapa = "e2_enviada";
    return r;
  }

  // ---- depois da E2: conferir o cofre e a resposta do Grok Machine
  r.etapa = "e2_enviada";
  const pedidoE2 = e2.detalhes?.["pedido"] as { command_id?: string } | undefined;
  const estadoE2 = pedidoE2?.command_id ? (await chamar<EstadoDoComando[]>(banco, "atlas_comandos_estado", { ids: [pedidoE2.command_id] }))[0] : undefined;
  const e2Confirmado = confirmou(estadoE2);
  const respostaBruta = estadoE2?.resultado?.["webhooks"];
  const resposta = respostaBruta && typeof respostaBruta === "object" ? (respostaBruta as Record<string, string>) : null;
  const rotulos = await chamar<Rotulo[]>(banco, "acesso_rotulos", { prefixo: ROTULO_WEBHOOK });
  const centraisSlugs = centrais.map((b) => b.slug);
  const pend = pendenciasDeWebhook(centraisSlugs, { quando: e2.quando, faltavam: (e2.detalhes?.["faltavam"] as string[] | undefined) ?? [] }, rotulos, resposta);
  const chaveWh = `retorno:${run}:webhooks`;
  const prazoVencido = horas(e2.quando, agora) >= ESPERA_WEBHOOK_H;
  if (pend.length && (e2Confirmado || prazoVencido)) {
    await notificar(deps, { chave: chaveWh, urgencia: "urgente", titulo: `Faltam webhooks dos Grok Bots do grupo ${grupo}`, corpo: `O Atlas pediu ao Grok Machine a conferência dos webhooks e ainda faltam: ${pend.map((p) => p.slug).join(", ")}. Sem eles o ouvinte não acorda esses bots na hora (a rotina de 5 minutos segue valendo).`, passos: passosDeWebhook(pend), metadata: { run, pendencias: pend } }, r);
    return r;
  }
  if (pend.length) return r; // ainda dentro do prazo e sem resposta: espera
  await resolver(deps, chaveWh);
  await resolver(deps, chaveAck);
  // ---- fim: conta de volta ao normal, registro fechado, notificação de conclusão
  if (!deps.seco) {
    // set_account_state tem argumentos nomeados (p_label, p_state), não o jsonb `p` das outras funções
    await banco.rpc("set_account_state", { p_label: conta.label, p_state: "active" });
    await auditar(banco, { acao: "retorno_grupo_concluido", alvo: run, registros: bots.length, projetos: [PROJETO], detalhes: { webhooks: resposta, confirmados: bots.filter((b) => !semConfirmar.includes(b.slug)).map((b) => b.slug), sem_confirmar: semConfirmar, e2_confirmado: e2Confirmado } }, deps.agora);
    await acompanhar("registro", () => marcarFinalizada(banco, registroId, deps.agora));
    await acompanhar("notificacao", () => notificar(deps, { chave: `retorno:${run}:concluido`, urgencia: "info", titulo: `Grupo ${grupo} (${conta.label}) reativado com o programa e o fluxo novos`, corpo: `${bots.length - semConfirmar.length} de ${bots.length} bot(s) confirmaram a atualização${semConfirmar.length ? ` (sem confirmar: ${semConfirmar.join(", ")})` : ""}. Webhooks conferidos. A conta ${conta.label} voltou a "ativa"; o trabalho continua no grupo que já estava valendo.` }, r));
  }
  r.acoes.push("concluido");
  r.etapa = "concluida";
  return r;
}

/**
 * Lê o painel e conduz o retorno de cada conta Grok que estava sem créditos e já passou da data de renovação. Só age depois de
 * `limit_resets_at`; o grupo ativo (para onde a troca mandou o trabalho) nunca é tocado.
 */
export async function verificarRetorno(deps: DepsDoRetorno, so?: { conta?: string; forcarAgora?: boolean }): Promise<ResultadoDoRetorno[]> {
  const { banco } = deps;
  const agora = (deps.agora ?? (() => new Date()))();
  const [contas, ativas, frota] = await Promise.all([banco.rpc<Conta[]>("list_accounts", {}), chamar<ContaAtiva[]>(banco, "conta_ativa_ler"), chamar<{ items: BotDoGrupo[] }>(banco, "list_fleet")]);
  const grupoAtivo = ativas.find((a) => a.provider === "grok")?.grupo_ativo ?? null;
  const resultados: ResultadoDoRetorno[] = [];
  for (const c of contas.filter((x) => x.provider === "grok" && x.state === "limit_reached" && x.limit_resets_at && (!so?.conta || x.label === so.conta))) {
    if (!so?.forcarAgora && Date.parse(String(c.limit_resets_at)) > agora.getTime()) continue;
    const bots = frota.items.filter((b) => b.account_label === c.label && b.metadata?.grupo);
    const grupo = bots[0]?.metadata?.grupo;
    if (!grupo || grupo === grupoAtivo) continue;
    resultados.push(await conduzir(deps, c, grupo, bots));
  }
  return resultados;
}
