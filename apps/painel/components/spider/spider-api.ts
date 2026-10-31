// A teia do Spider (GET /v1/painel/spider/teia → painel.spider_teia): nós (agentes com a saúde), fios (quem criou quem,
// quem conversou, comandos do Vega) e o estado da varredura. O nome do estado de tela "consertando" não vem do banco:
// nasce no hook quando a contagem de nós presos cai entre duas leituras (o Spider consertou).
import { apiRequest } from '../../lib/http';
import { type Camada, camadaDe } from '../../lib/camadas';
import { type Linha, ehLinha, texto, textoOu, numero } from '../../lib/valores';

export type EstadoDoSpider = 'tecendo' | 'consertando' | 'alerta' | 'dormindo';
export type SaudeDoNo = 'ok' | 'preso' | 'offline';

export interface NoDaTeia {
  id: string;
  slug: string;
  nome: string;
  camada: Camada;
  saude: SaudeDoNo;
  /** estado do agente na frota (online, busy, idle, offline…) */
  status: string;
  ultimoSinal: string | null;
}

export interface FioDaTeia {
  de: string;
  para: string;
  tipo: 'cria' | 'conversa' | 'comando';
  n: number;
}

export interface RondaDaVps {
  em: string;
  alerta: number;
  aviso: number;
  info: number;
  pedidos: number;
  duracaoMs: number | null;
  sondas: { nome: string; ok: boolean; ms: number | null }[];
  maquina: { host: string; memoriaPct: number | null; discoPct: number | null; cargaPorNucleo: number | null; ativoHoras: number | null; nucleos: number | null } | null;
}

export interface Teia {
  /** do banco: tecendo (limpo), atencao (aviso) ou alerta (rotina travada) */
  estado: 'tecendo' | 'atencao' | 'alerta';
  sol: string | null;
  nos: NoDaTeia[];
  fios: FioDaTeia[];
  presos: number;
  geradoEm: string | null;
  /** a última ronda da aplicação do Spider na VPS (origem `spider-vps`); null se ela ainda não rodou */
  ronda: RondaDaVps | null;
  /** o último ciclo da painel-api (origem `spider`) */
  cicloEm: string | null;
}

const TIPOS = ['cria', 'conversa', 'comando'] as const;

function mapearRonda(em: string, rr: Linha): RondaDaVps {
  const m = ehLinha(rr.maquina) ? rr.maquina : null;
  return {
    em,
    alerta: numero(rr.alerta) ?? 0,
    aviso: numero(rr.aviso) ?? 0,
    info: numero(rr.info) ?? 0,
    pedidos: numero(rr.pedidos) ?? 0,
    duracaoMs: numero(rr.duracao_ms),
    sondas: (Array.isArray(rr.sondas) ? rr.sondas.filter(ehLinha) : []).map((s) => ({ nome: textoOu(s.nome, '?'), ok: s.ok === true, ms: numero(s.ms) })),
    maquina: m ? { host: textoOu(m.host, '?'), memoriaPct: numero(m.memoriaPct), discoPct: numero(m.discoPct), cargaPorNucleo: numero(m.cargaPorNucleo), ativoHoras: numero(m.ativoHoras), nucleos: numero(m.nucleos) } : null,
  };
}

export function mapearTeia(d: unknown): Teia {
  const o = ehLinha(d) ? d : {};
  const nos = (Array.isArray(o.nos) ? o.nos.filter(ehLinha) : []).map((n): NoDaTeia => {
    const saude = texto(n.saude);
    return {
      id: textoOu(n.id, ''),
      slug: textoOu(n.slug, ''),
      nome: textoOu(n.nome, textoOu(n.slug, '')),
      camada: camadaDe(n.camada, 'other', null),
      saude: saude === 'preso' || saude === 'offline' ? saude : 'ok',
      status: textoOu(n.status, ''),
      ultimoSinal: texto(n.ultimo_sinal),
    };
  });
  const fios = (Array.isArray(o.fios) ? o.fios.filter(ehLinha) : [])
    .map((f): FioDaTeia => ({
      de: textoOu(f.de, ''),
      para: textoOu(f.para, ''),
      tipo: (TIPOS as readonly string[]).includes(texto(f.tipo) ?? '') ? (f.tipo as FioDaTeia['tipo']) : 'cria',
      n: numero(f.n) ?? 1,
    }))
    .filter((f) => f.de && f.para);
  const estado = texto(o.estado);
  const r = ehLinha(o.ronda) ? o.ronda : null;
  const rr = r && ehLinha(r.resumo) ? r.resumo : {};
  const c = ehLinha(o.ciclo) ? o.ciclo : null;
  return {
    estado: estado === 'alerta' || estado === 'atencao' ? estado : 'tecendo',
    sol: texto(o.sol),
    nos,
    fios,
    presos: nos.filter((n) => n.saude === 'preso').length,
    geradoEm: texto(o.gerado_em),
    ronda: r && texto(r.em) ? mapearRonda(textoOu(r.em, ''), rr) : null,
    cicloEm: c ? texto(c.em) : null,
  };
}

export async function buscarTeia(horas = 24, signal?: AbortSignal): Promise<Teia> {
  return mapearTeia(await apiRequest<unknown>(`spider/teia?horas=${horas}`, { signal }));
}

export const TEXTO_DO_ESTADO: Record<EstadoDoSpider, string> = {
  tecendo: 'Tecendo: a teia está firme',
  consertando: 'Consertando: o Spider soldou um nó preso',
  alerta: 'Alerta: nós presos esperando conserto',
  dormindo: 'Dormindo: nada a vigiar agora',
};

/** "há 3 min", "há 2 h": o tempo desde um instante, em palavras curtas. */
export function haQuanto(instante: string | null, agora = Date.now()): string {
  if (!instante) return 'nunca';
  const min = Math.max(0, Math.round((agora - Date.parse(instante)) / 60000));
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  return h < 48 ? `há ${h} h` : `há ${Math.round(h / 24)} dias`;
}
