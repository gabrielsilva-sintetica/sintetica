// Mapa da operação: o caminho de um pedido pela estrutura de verdade, montado só de dado real (frota, resumo da Central,
// decisões pendentes). Gabriel e Bruno falam com o painel → o Vega (Sol) decide e despacha → a fila `commands` no banco →
// o ouvinte acorda o Diretor na máquina do Grok → o Diretor delega a Gerentes, Indústrias e Workers → a resposta volta ao
// Vega pelo `a2a responder`. Os Especialistas ficam fora da hierarquia, ligados direto ao Sol (Manual de Bordo).
// Nada aqui inventa número: sem dado, o valor fica "sem dado" e a ligação não anima.
import type { IdDaPeca } from '../../components/pecas/catalogo';
import type { Camada } from '../../lib/camadas';
import type { AgenteDaFrota, Frota } from '../agentes/frota/frota-api';
import { idadeEmMin, minutos, situacaoDoPulso, usd, type CentralResumo } from './central';

export type IdDoNo = 'voce' | 'sol' | 'fila' | 'diretor' | 'gerente' | 'fabrica' | 'worker' | 'agente';
export type EstadoDoPonto = 'trabalhando' | 'aguardando' | 'offline' | 'erro';

export interface PontoDoNo {
  slug: string;
  nome: string;
  estado: EstadoDoPonto;
  tipo: string;
  provedor: string | null;
}

export interface MetricaDoNo {
  rotulo: string;
  valor: string;
  alerta?: boolean;
}

export interface ContagemDoNo {
  valor: string;
  sufixo: string;
  alerta?: boolean;
}

export interface NoDoMapa {
  id: IdDoNo;
  /** camada da frota que o nó representa (a cor e o link para a faixa da hierarquia); `null` nos nós de infraestrutura */
  camada: Camada | null;
  titulo: string;
  /** onde roda, em uma linha */
  onde: string;
  peca: IdDaPeca;
  /** o nó mais importante da coluna (peça maior e loop) */
  destaque: boolean;
  online: number;
  total: number;
  trabalhando: number;
  erro: number;
  pontos: PontoDoNo[];
  /** o número grande do cartão quando não é "online/total" (Painel, Vega e fila não têm esse par) */
  contagem?: ContagemDoNo;
  metricas: MetricaDoNo[];
  /** o que o nó está fazendo agora, em uma frase */
  agora: string;
}

export type TipoDeLigacao = 'ida' | 'volta' | 'direta';

export interface LigacaoDoMapa {
  id: string;
  de: IdDoNo;
  para: IdDoNo;
  rotulo: string;
  tipo: TipoDeLigacao;
  /** quantas partículas correm pela ligação (0 = parada): vem de contagens reais */
  particulas: number;
  alerta: boolean;
}

export interface InfraDoMapa {
  id: string;
  rotulo: string;
  valor: string;
  estado: 'ok' | 'atencao' | 'parado' | 'sem';
  nota: string;
}

export interface MapaDaOperacao {
  nos: NoDoMapa[];
  ligacoes: LigacaoDoMapa[];
  infra: InfraDoMapa[];
}

export interface EntradaDoMapa {
  frota: Frota | null;
  central: CentralResumo | null;
  decisoesPendentes: number;
  fluxoConectado: boolean;
  /** quanto a API demorou na última leitura da Central, em ms */
  latenciaApiMs: number | null;
  agora: number | null;
}

const estadoDoAgente = (a: AgenteDaFrota): EstadoDoPonto =>
  a.status === 'busy' ? 'trabalhando' : a.status === 'error' ? 'erro' : a.status === 'offline' ? 'offline' : 'aguardando';

const PESO: Record<EstadoDoPonto, number> = { trabalhando: 0, erro: 1, aguardando: 2, offline: 3 };

function pontosDa(agentes: AgenteDaFrota[]): PontoDoNo[] {
  return agentes
    .map((a) => ({ slug: a.slug, nome: a.nome, estado: estadoDoAgente(a), tipo: a.tipo, provedor: a.provedor }))
    .sort((a, b) => PESO[a.estado] - PESO[b.estado] || a.nome.localeCompare(b.nome));
}

const contar = (agentes: AgenteDaFrota[]) => ({
  total: agentes.length,
  online: agentes.filter((a) => a.status !== 'offline').length,
  trabalhando: agentes.filter((a) => a.status === 'busy').length,
  erro: agentes.filter((a) => a.status === 'error').length,
});

function mediana(v: number[]): number | null {
  if (v.length === 0) return null;
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** "Claude Code · 11, Antigravity · 1": a contagem por ferramenta, as maiores primeiro. */
function porTipo(agentes: AgenteDaFrota[], nomes: Record<string, string>): string {
  const mapa = new Map<string, number>();
  for (const a of agentes) {
    const nome = nomes[a.tipo] ?? nomes[a.provedor ?? ''] ?? a.tipo;
    mapa.set(nome, (mapa.get(nome) ?? 0) + 1);
  }
  return [...mapa.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, q]) => `${n} · ${q}`).join(', ') || 'sem agentes';
}

const NOMES_DE_FERRAMENTA: Record<string, string> = {
  claude_code: 'Claude Code',
  antigravity: 'Antigravity',
  gpt: 'Codex',
  terminal: 'Terminal',
  cursor_cloud: 'Cursor Cloud',
  colab: 'Colab',
  cloud_vm: 'VM',
  chatgpt_web: 'ChatGPT',
  gemini_web: 'Gemini',
  grok_web: 'Grok',
  deepseek_web: 'DeepSeek',
  claude_web: 'Claude',
  origin_web: 'Origin',
  openai: 'ChatGPT',
  xai: 'Grok',
  google: 'Gemini',
};

const limitar = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

export function montarMapa({ frota, central, decisoesPendentes, fluxoConectado, latenciaApiMs, agora }: EntradaDoMapa): MapaDaOperacao {
  const da = (camada: Camada) => (frota?.agentes ?? []).filter((a) => a.camada === camada);
  const sol = da('sol');
  const diretores = da('diretor');
  const gerentes = da('gerente');
  const fabricas = da('fabrica');
  const workers = da('worker');
  const agentes = da('agente');
  const fila = central?.fila ?? null;
  const hoje = central?.vega.hoje ?? null;
  const p50s = (central?.diretores ?? []).map((d) => d.p50Min).filter((v): v is number => v !== null);
  const concluidos = (central?.diretores ?? []).reduce((s, d) => s + d.concluidos, 0);
  const rotinasAtivas = (central?.rotinas ?? []).filter((r) => r.ativa);
  const naFila = fila?.naFila ?? 0;
  const semDado = 'sem dado';

  const cDiretor = contar(diretores);
  const cGerente = contar(gerentes);
  const cFabrica = contar(fabricas);
  const cWorker = contar(workers);
  const cAgente = contar(agentes);
  const cSol = contar(sol);

  const nos: NoDoMapa[] = [
    {
      id: 'voce',
      camada: null,
      titulo: 'Painel',
      onde: 'Gabriel e Bruno · app na Vercel',
      peca: 'sede-sintetica',
      destaque: false,
      online: fluxoConectado ? 1 : 0,
      total: 1,
      trabalhando: 0,
      erro: 0,
      pontos: [],
      contagem: { valor: String(decisoesPendentes), sufixo: decisoesPendentes === 1 ? 'aguarda seu aval' : 'aguardam seu aval', alerta: decisoesPendentes > 0 },
      metricas: [{ rotulo: 'Fluxo ao vivo', valor: fluxoConectado ? 'conectado' : 'sem conexão', alerta: !fluxoConectado }],
      agora: decisoesPendentes > 0 ? `${decisoesPendentes} comando${decisoesPendentes === 1 ? '' : 's'} esperando o seu aval` : 'nenhuma decisão pendente',
    },
    {
      id: 'sol',
      camada: 'sol',
      titulo: 'Vega',
      onde: 'Fly · painel-api e agente Claude',
      peca: 'sol',
      destaque: true,
      ...cSol,
      pontos: pontosDa(sol),
      contagem: { valor: hoje ? String(hoje.chamadas) : '—', sufixo: 'chamadas hoje' },
      metricas: [
        { rotulo: 'Custo hoje', valor: hoje ? usd(hoje.custoUsd) : semDado },
        { rotulo: 'Cache', valor: hoje && hoje.chamadas > 0 ? `${hoje.cachePct.toFixed(0)}%` : semDado },
        { rotulo: 'Rotinas', valor: central ? `${rotinasAtivas.length} ativas` : semDado },
      ],
      agora: hoje ? `${hoje.chamadas} chamada${hoje.chamadas === 1 ? '' : 's'} hoje, ${hoje.frias} fria${hoje.frias === 1 ? '' : 's'}` : 'sem leitura do uso',
    },
    {
      id: 'fila',
      camada: null,
      titulo: 'Fila de comandos',
      onde: 'Supabase · tabela commands',
      peca: 'servico-supabase',
      destaque: false,
      online: central ? 1 : 0,
      total: 1,
      trabalhando: 0,
      erro: 0,
      pontos: [],
      contagem: { valor: fila ? String(naFila) : '—', sufixo: 'na fila' },
      metricas: [
        { rotulo: 'Mais antigo', valor: fila?.maisAntigoMin == null ? 'nenhum' : minutos(fila.maisAntigoMin), alerta: (fila?.maisAntigoMin ?? 0) > 30 },
        { rotulo: 'Aguardam aval', valor: fila ? String(fila.aguardandoAval) : semDado },
      ],
      agora: fila ? (naFila === 0 ? 'fila limpa' : `${naFila} pedido${naFila === 1 ? '' : 's'} a caminho dos Diretores`) : 'sem leitura da fila',
    },
    {
      id: 'diretor',
      camada: 'diretor',
      titulo: 'Diretores',
      onde: 'Máquina do Grok · Debian 13, 8 vCPU, 15 GiB',
      peca: 'estacao-de-batalha',
      destaque: true,
      ...cDiretor,
      pontos: pontosDa(diretores),
      metricas: [
        { rotulo: 'Pedido concluído', valor: p50s.length ? `${minutos(mediana(p50s))} (mediana)` : semDado },
        { rotulo: 'Concluídos em 7 dias', valor: central ? String(concluidos) : semDado },
      ],
      agora: `${cDiretor.trabalhando} de ${cDiretor.total} trabalhando agora`,
    },
    {
      id: 'gerente',
      camada: 'gerente',
      titulo: 'Gerentes',
      onde: 'PC do Gabriel · sessões de código',
      peca: 'cruzador',
      destaque: false,
      ...cGerente,
      pontos: pontosDa(gerentes),
      metricas: [{ rotulo: 'Ferramentas', valor: porTipo(gerentes, NOMES_DE_FERRAMENTA) }],
      agora: `${cGerente.trabalhando} em trabalho, ${cGerente.online - cGerente.trabalhando} livres`,
    },
    {
      id: 'fabrica',
      camada: 'fabrica',
      titulo: 'Indústrias',
      onde: 'Nuvem · Cursor Cloud, Colab, VMs',
      peca: 'estaleiro',
      destaque: false,
      ...cFabrica,
      pontos: pontosDa(fabricas),
      metricas: [{ rotulo: 'Máquinas', valor: porTipo(fabricas, NOMES_DE_FERRAMENTA) }],
      agora: `${cFabrica.trabalhando} rodando, ${cFabrica.online - cFabrica.trabalhando} prontas`,
    },
    {
      id: 'worker',
      camada: 'worker',
      titulo: 'Workers',
      onde: 'Navegador · chats com a cota dos planos',
      peca: 'worker',
      destaque: false,
      ...cWorker,
      pontos: pontosDa(workers),
      metricas: [{ rotulo: 'Chats', valor: porTipo(workers, NOMES_DE_FERRAMENTA) }],
      agora: `${cWorker.trabalhando} em tarefa, ${cWorker.online - cWorker.trabalhando} livres`,
    },
    {
      id: 'agente',
      camada: 'agente',
      titulo: 'Especialistas',
      onde: 'Fora da hierarquia · ligados direto ao Sol',
      peca: 'estacao-veluna',
      destaque: false,
      ...cAgente,
      pontos: pontosDa(agentes),
      metricas: [{ rotulo: 'Função fixa', valor: 'Distilla, Veluna, Zombee, Prompt-Lens' }],
      agora: cAgente.total === 0 ? 'nenhum especialista cadastrado ainda' : `${cAgente.trabalhando} em trabalho`,
    },
  ];

  const ligacoes: LigacaoDoMapa[] = [
    { id: 'voce-sol', de: 'voce', para: 'sol', rotulo: 'aval', tipo: 'ida', particulas: decisoesPendentes > 0 ? 2 : fluxoConectado ? 1 : 0, alerta: decisoesPendentes > 0 },
    { id: 'sol-fila', de: 'sol', para: 'fila', rotulo: 'despacha', tipo: 'ida', particulas: limitar((hoje?.chamadas ?? 0) > 0 ? 1 + cSol.trabalhando : 0, 3), alerta: false },
    { id: 'fila-diretor', de: 'fila', para: 'diretor', rotulo: naFila > 0 ? `${naFila} na fila` : 'ouvinte · 3 s', tipo: 'ida', particulas: limitar(naFila > 0 ? naFila : cDiretor.trabalhando > 0 ? 1 : 0, 6), alerta: (fila?.maisAntigoMin ?? 0) > 30 },
    { id: 'diretor-gerente', de: 'diretor', para: 'gerente', rotulo: 'delega', tipo: 'ida', particulas: limitar(cGerente.trabalhando, 5), alerta: false },
    { id: 'diretor-fabrica', de: 'diretor', para: 'fabrica', rotulo: 'delega', tipo: 'ida', particulas: limitar(cFabrica.trabalhando, 5), alerta: false },
    { id: 'diretor-worker', de: 'diretor', para: 'worker', rotulo: 'delega', tipo: 'ida', particulas: limitar(cWorker.trabalhando, 5), alerta: false },
    { id: 'diretor-sol', de: 'diretor', para: 'sol', rotulo: 'responde pelo a2a', tipo: 'volta', particulas: limitar(cDiretor.trabalhando > 0 ? Math.ceil(cDiretor.trabalhando / 2) : 0, 4), alerta: false },
    { id: 'sol-agente', de: 'sol', para: 'agente', rotulo: 'chama direto', tipo: 'direta', particulas: limitar(cAgente.trabalhando, 3), alerta: false },
  ];

  const pulsoAmostra = central?.pulsos.find((p) => p.slug === 'central-amostra') ?? null;
  const rotinasAtrasadas = rotinasAtivas.filter((r) => r.proxima && agora !== null && new Date(r.proxima).getTime() < agora - 15 * 60_000).length;
  const idadeDoResumo = idadeEmMin(central?.geradoEm ?? null, agora);
  const infra: InfraDoMapa[] = [
    {
      id: 'api',
      rotulo: 'API do painel (Fly)',
      valor: latenciaApiMs === null ? 'sem leitura' : `${Math.round(latenciaApiMs)} ms`,
      estado: latenciaApiMs === null ? 'sem' : latenciaApiMs > 2500 ? 'atencao' : 'ok',
      nota: 'tempo da última leitura da Central',
    },
    {
      id: 'banco',
      rotulo: 'Banco e fila (Supabase)',
      valor: central ? 'respondendo' : 'sem leitura',
      estado: central ? 'ok' : 'sem',
      nota: idadeDoResumo === null ? 'sem medida' : `medido há ${minutos(idadeDoResumo)}`,
    },
    {
      id: 'cron',
      rotulo: 'Cron da máquina do Grok',
      valor: pulsoAmostra ? (situacaoDoPulso(pulsoAmostra, agora) === 'em_dia' ? 'em dia' : situacaoDoPulso(pulsoAmostra, agora) === 'nunca' ? 'não rodou' : 'atrasado') : 'sem dado',
      estado: !pulsoAmostra ? 'sem' : situacaoDoPulso(pulsoAmostra, agora) === 'em_dia' ? 'ok' : situacaoDoPulso(pulsoAmostra, agora) === 'nunca' ? 'parado' : 'atencao',
      nota: pulsoAmostra ? `amostra a cada ${pulsoAmostra.intervaloMin} min · ${pulsoAmostra.execucoes} execuções` : 'amostra da Central',
    },
    {
      id: 'rotinas',
      rotulo: 'Rotinas do Vega',
      valor: central ? (rotinasAtrasadas > 0 ? `${rotinasAtrasadas} atrasada${rotinasAtrasadas === 1 ? '' : 's'}` : 'no horário') : 'sem dado',
      estado: !central ? 'sem' : rotinasAtrasadas > 0 ? 'atencao' : 'ok',
      nota: central ? `${rotinasAtivas.length} ativas` : 'agendador na painel-api',
    },
  ];
  return { nos, ligacoes, infra };
}
