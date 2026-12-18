// Troca de contas gatilhada pelo Atlas (contrato 03/11/2026 § 2.1 e § 2.5). Sem modelo: é código. Quando a conta ativa de uma
// camada fica indisponível (`painel.ai_accounts.state` diferente de `active`; o aviso de créditos dos Grok Bots também grava
// esse estado), o Atlas (1) confere as VMs do Colab, (2) muda no painel de onde vêm os dados (`painel.trocar_conta`, que
// também escreve a auditoria da troca), (3) lê o MD de memórias das máquinas que saem, (4) manda às máquinas do outro grupo
// o que estava em execução (projetos, MD de continuidade, links dos Workers) para criarem os chats e seguirem como se nada
// tivesse acontecido, (5) religa os registros à conta nova. Idempotente: com a troca já feita, não faz nada.
import { chamar, type Banco } from "./banco.ts";
import { auditar, listarAbertos, type Registro } from "./registro-de-tarefas.ts";

export interface ContaAtiva {
  camada: string;
  provider: string;
  conta_ativa: string;
  grupo_ativo?: string | null;
}
export interface Conta {
  label: string;
  provider: string;
  state: string;
  limit_resets_at?: string | null;
  failover_order?: number | null;
}
export interface AgenteDoGrupo {
  slug: string;
  account_label?: string | null;
  metadata?: { grupo?: string } | null;
}

export interface PlanoDeTroca {
  camada: string;
  provider: string;
  de: string;
  para: string;
  grupo_de: string | null;
  grupo_para: string | null;
  bots_de: string[];
  bots_para: string[];
  motivo: string;
  limit_resets_at: string | null;
}

const grupoDe = (agentes: AgenteDoGrupo[], conta: string): string | null => agentes.find((a) => a.account_label === conta && a.metadata?.grupo)?.metadata?.grupo ?? null;
const slugsDo = (agentes: AgenteDoGrupo[], grupo: string | null): string[] => (grupo ? agentes.filter((a) => a.metadata?.grupo === grupo).map((a) => a.slug).sort() : []);

/** Puro: dado o estado do painel, quais camadas precisam trocar e para qual conta. */
export function planejarTrocas(ativas: ContaAtiva[], contas: Conta[], agentes: AgenteDoGrupo[]): { planos: PlanoDeTroca[]; sem_destino: { camada: string; provider: string; de: string; motivo: string }[] } {
  const planos: PlanoDeTroca[] = [];
  const sem_destino: { camada: string; provider: string; de: string; motivo: string }[] = [];
  for (const a of ativas) {
    const atual = contas.find((c) => c.label === a.conta_ativa);
    if (!atual || atual.state === "active") continue;
    const candidatas = contas
      .filter((c) => c.provider === a.provider && c.label !== a.conta_ativa && c.state === "active")
      .sort((x, y) => (x.failover_order ?? 99) - (y.failover_order ?? 99) || x.label.localeCompare(y.label));
    const motivo = `${atual.label} em ${atual.state}${atual.limit_resets_at ? ` (renova ${atual.limit_resets_at})` : ""}`;
    // Grok: o grupo da conta nova vem dos agentes registrados com ela; sem agentes na conta nova, não há para onde mandar.
    const destino = a.provider === "grok" ? candidatas.find((c) => grupoDe(agentes, c.label)) : candidatas[0];
    if (!destino) {
      sem_destino.push({ camada: a.camada, provider: a.provider, de: a.conta_ativa, motivo });
      continue;
    }
    const grupo_de = a.grupo_ativo ?? grupoDe(agentes, a.conta_ativa);
    const grupo_para = a.provider === "grok" ? grupoDe(agentes, destino.label) : null;
    planos.push({ camada: a.camada, provider: a.provider, de: a.conta_ativa, para: destino.label, grupo_de, grupo_para, bots_de: a.provider === "grok" ? slugsDo(agentes, grupo_de) : [], bots_para: a.provider === "grok" ? slugsDo(agentes, grupo_para) : [], motivo, limit_resets_at: atual.limit_resets_at ?? null });
  }
  return { planos, sem_destino };
}

export interface DepsDaTroca {
  banco: Banco;
  /** Lê um MD do repositório (o espelho do painel: `ler_md_repositorio`); devolve null se não existir. */
  lerMd(caminho: string): Promise<string | null>;
  /** Pedido na fila da VPS (`vps/pedir`), usado só quando os Gerentes vão continuar pela VPS. */
  pedirVps?(p: { titulo: string; prompt: string; frente: string }): Promise<{ id: string }>;
  agora?: () => Date;
}
export interface OpcoesDaTroca {
  /** Onde os Gerentes (Claude Code, Antigravity) continuam: nas máquinas Grok (padrão) ou na VPS. */
  gerentesPor?: "grok" | "vps";
  /** Só estas camadas entram na verificação (simulações e testes); sem isso, todas as de `contas_ativas`. */
  apenasCamadas?: string[];
}

export interface ResultadoDaTroca {
  plano: PlanoDeTroca;
  estado: "trocada" | "ja_trocada";
  registros: number;
  projetos: string[];
  pedidos_aos_bots: string[];
  pedidos_a_vps: string[];
  colab_ativas: number;
  mds_lidos: string[];
  mds_ausentes: string[];
}

const LIMITE_DO_TEXTO = 11_500; // talk_to_agent aceita até 12000 caracteres
const aparar = (t: string, n: number) => (t.length > n ? `${t.slice(0, n)}\n[…cortado: o MD inteiro está no caminho acima]` : t);

function resumoDosRegistros(rs: Registro[]): string {
  if (!rs.length) return "(nenhuma tarefa aberta no registro)";
  return rs
    .map((r) => {
      const links = (r.worker_links ?? []).map((w) => `    - Worker ${w.worker}: reabra o MESMO chat em ${w.url}${w.titulo ? ` ("${w.titulo}")` : ""}`);
      return [`- [${r.estado}] ${r.projeto}: ${r.titulo} (registro ${r.id}, ${r.camada}${r.agente_slug ? `, ${r.agente_slug}` : ""})`, r.ultimo_ponto ? `    onde parou: ${r.ultimo_ponto}` : "", r.md_continuidade ? `    MD de continuidade: ${r.md_continuidade}${r.repo ? ` (repo ${r.repo}${r.branch ? `, branch ${r.branch}` : ""})` : ""}` : "", ...links].filter(Boolean).join("\n");
    })
    .join("\n");
}

export async function executarTroca(deps: DepsDaTroca, plano: PlanoDeTroca, opcoes: OpcoesDaTroca = {}): Promise<ResultadoDaTroca> {
  const { banco } = deps;
  const agora = deps.agora ?? (() => new Date());
  const vazio = { registros: 0, projetos: [], pedidos_aos_bots: [], pedidos_a_vps: [], colab_ativas: 0, mds_lidos: [], mds_ausentes: [] };
  // idempotência: relê a linha; se já não é a conta que saiu, outra rodada (ou o painel) já trocou
  const linha = (await chamar<ContaAtiva[]>(banco, "conta_ativa_ler", { camada: plano.camada, provider: plano.provider }))[0];
  if (!linha || linha.conta_ativa !== plano.de) return { plano, estado: "ja_trocada", ...vazio };

  // (1) VMs do Colab: o Atlas só confere, não desliga (a regra é não desligar até o fim da tarefa)
  const colab = (await chamar<{ items: { id: string; session_name: string; state: string }[] }>(banco, "list_colab_jobs", { state: ["queued", "running"] })).items;

  // (2) a troca no painel (e a auditoria dela, que a função grava)
  await chamar(banco, "trocar_conta", { camada: plano.camada, provider: plano.provider, conta_ativa: plano.para, ...(plano.grupo_para ? { grupo_ativo: plano.grupo_para } : {}), motivo: plano.motivo, por: "atlas", ...(plano.limit_resets_at ? { limit_resets_at: plano.limit_resets_at } : {}) });

  // (3) o que estava em execução na conta que saiu
  const abertos = await listarAbertos(banco, { conta_label: plano.de });
  const projetos = [...new Set(abertos.flatMap((r) => (r.projeto ? [r.projeto] : [])))];
  const mds = new Map<string, string | null>();
  for (const slug of plano.bots_de) mds.set(slug, await deps.lerMd(`continuidade/grok/${slug}.md`).catch(() => null));
  const mds_lidos = [...mds].filter(([, t]) => t).map(([s]) => `continuidade/grok/${s}.md`);
  const mds_ausentes = [...mds].filter(([, t]) => !t).map(([s]) => `continuidade/grok/${s}.md`);

  // (4) máquinas do outro grupo (Grok) criam os chats e seguem; Gerentes pela VPS só se for o escolhido
  const gerentesPelaVps = opcoes.gerentesPor === "vps" && !!deps.pedirVps;
  const paraGrok = gerentesPelaVps ? abertos.filter((r) => r.camada !== "gerente") : abertos;
  const pedidos_aos_bots: string[] = [];
  const pedidos_a_vps: string[] = [];
  const avisoColab = colab.length ? `VMs do Colab ativas (NÃO desligar até o fim da tarefa): ${colab.map((c) => `${c.session_name} (${c.state})`).join(", ")}.` : "Nenhuma VM do Colab ativa agora.";
  for (const slug of plano.bots_para) {
    const gemeo = slug.replace(/-b$/, "");
    const md = mds.get(slug.endsWith("-b") ? gemeo : `${slug}-b`) ?? mds.get(gemeo) ?? null;
    const cabeca = `O Atlas trocou a conta de ${plano.provider} da camada ${plano.camada}: saiu ${plano.de} (${plano.motivo}); passou a valer ${plano.para}${plano.grupo_para ? ` (grupo ${plano.grupo_para})` : ""}. Você é ${slug}: passe a ser o ativo, atualize-se pelo MD de memórias abaixo e, se for o Task Giver ou o Diretor do projeto, crie os chats necessários para continuar o que estava em execução, como se nada tivesse acontecido. Workers: reabra os MESMOS chats pelos links. Gerentes (Claude Code, Antigravity): continue o projeto lendo o MD de continuidade do repositório. ${avisoColab}`;
    const corpoRegistros = `TAREFAS EM ANDAMENTO OU PARADAS (painel.registro_tarefas):\n${resumoDosRegistros(paraGrok)}`;
    const folga = LIMITE_DO_TEXTO - cabeca.length - corpoRegistros.length - 120;
    const corpoMd = md ? `MEMÓRIAS DAS ÚLTIMAS 24 H (${slug.endsWith("-b") ? gemeo : `${slug}-b`}; continuidade/grok/):\n${aparar(md, Math.max(500, folga))}` : "(sem MD de memórias deste bot: use só o registro de tarefas)";
    const texto = aparar(`${cabeca}\n\n${corpoRegistros}\n\n${corpoMd}`, LIMITE_DO_TEXTO);
    const r = await chamar<{ command_id?: string; id?: string }>(banco, "talk_to_agent", { agent: slug, text: texto, intent: "message", author: "vega", context: { origem: "atlas", troca: { camada: plano.camada, de: plano.de, para: plano.para } } });
    pedidos_aos_bots.push(`${slug}:${r.command_id ?? r.id ?? "ok"}`);
  }
  if (gerentesPelaVps) {
    for (const g of abertos.filter((r) => r.camada === "gerente")) {
      const p = await deps.pedirVps!({
        titulo: `Continuar ${g.projeto}: ${g.titulo}`.slice(0, 160),
        frente: `${g.projeto}:continuidade`,
        prompt: `A conta de ${plano.provider} (${plano.de}) ficou indisponível e o Atlas trocou para ${plano.para}. Continue o projeto ${g.projeto} (${g.titulo}) lendo o MD de continuidade do repositório${g.md_continuidade ? `: ${g.md_continuidade}` : ""}${g.repo ? ` (repo ${g.repo}${g.branch ? `, branch ${g.branch}` : ""})` : ""}. ${g.ultimo_ponto ? `Onde parou: ${g.ultimo_ponto}. ` : ""}Registro da tarefa: ${g.id}. Siga as regras do repositório (CLAUDE.md).`,
      });
      pedidos_a_vps.push(p.id);
    }
  }

  // (5) os registros seguem a conta nova; o histórico da troca fica no metadata
  for (const r of abertos) {
    await chamar(banco, "registro_tarefa_gravar", { id: r.id, conta_label: plano.para, ...(plano.grupo_para ? { grupo: plano.grupo_para } : {}), metadata: { troca: { de: plano.de, para: plano.para, em: agora().toISOString() } } });
  }
  await auditar(banco, { acao: "criacao_de_chats", alvo: `${plano.camada}/${plano.provider}: ${plano.de} -> ${plano.para}`, registros: abertos.length, projetos, detalhes: { pedidos_aos_bots, pedidos_a_vps, mds_lidos, mds_ausentes, colab_ativas: colab.map((c) => c.session_name), gerentes_por: gerentesPelaVps ? "vps" : "grok" } }, agora);
  return { plano, estado: "trocada", registros: abertos.length, projetos, pedidos_aos_bots, pedidos_a_vps, colab_ativas: colab.length, mds_lidos, mds_ausentes };
}

/** Quando o aviso de "sem conta para onde ir" saiu pela última vez (na memória do processo; repete a cada 6 h). */
const avisadosSemDestino = new Map<string, number>();
export const esquecerAvisos = () => avisadosSemDestino.clear();

export interface VerificacaoDeContas {
  trocas: ResultadoDaTroca[];
  sem_destino: { camada: string; provider: string; de: string; motivo: string }[];
}

/** Lê o painel, planeja e executa; é o que a rotina chama de tempos em tempos. */
export async function verificarContas(deps: DepsDaTroca, opcoes: OpcoesDaTroca = {}): Promise<VerificacaoDeContas> {
  const { banco } = deps;
  const [ativas, contas, frota] = await Promise.all([chamar<ContaAtiva[]>(banco, "conta_ativa_ler"), banco.rpc<Conta[]>("list_accounts", {}), chamar<{ items: AgenteDoGrupo[] }>(banco, "list_fleet")]);
  const agentes = frota.items.filter((a) => a.metadata?.grupo);
  const { planos, sem_destino } = planejarTrocas(opcoes.apenasCamadas ? ativas.filter((a) => opcoes.apenasCamadas!.includes(a.camada)) : ativas, contas, agentes);
  const trocas: ResultadoDaTroca[] = [];
  for (const p of planos) trocas.push(await executarTroca(deps, p, opcoes));
  // sem conta para onde ir: registra uma vez a cada 6 h (a rotina roda de 5 em 5 minutos)
  const agoraMs = (deps.agora ?? (() => new Date()))().getTime();
  for (const s of sem_destino) {
    const alvo = `${s.camada}/${s.provider}: ${s.de}`;
    if (agoraMs - (avisadosSemDestino.get(alvo) ?? 0) < 6 * 3600_000) continue;
    avisadosSemDestino.set(alvo, agoraMs);
    await auditar(banco, { acao: "troca_impossivel", alvo, detalhes: { motivo: s.motivo, falta: "conta ativa do mesmo provedor (e, no Grok, com agentes do grupo)" } }, deps.agora);
  }
  return { trocas, sem_destino };
}
