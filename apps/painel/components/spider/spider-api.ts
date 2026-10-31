// A teia do Spider (GET /v1/painel/spider/teia → painel.spider_teia): nós (agentes com a saúde), fios (quem criou quem,
// quem conversou, comandos do Vega) e o estado da varredura. O nome do estado de tela "consertando" não vem do banco:
// nasce no hook quando a contagem de nós presos cai entre duas leituras (o Spider consertou).
import { apiRequest } from '../../lib/http';
import { type Camada, camadaDe } from '../../lib/camadas';
import { ehLinha, texto, textoOu, numero } from '../../lib/valores';

export type EstadoDoSpider = 'tecendo' | 'consertando' | 'alerta' | 'dormindo';
export type SaudeDoNo = 'ok' | 'preso' | 'offline';

export interface NoDaTeia {
  id: string;
  slug: string;
  nome: string;
  camada: Camada;
  saude: SaudeDoNo;
}

export interface FioDaTeia {
  de: string;
  para: string;
  tipo: 'cria' | 'conversa' | 'comando';
  n: number;
}

export interface Teia {
  /** do banco: tecendo (limpo), atencao (aviso) ou alerta (rotina travada) */
  estado: 'tecendo' | 'atencao' | 'alerta';
  sol: string | null;
  nos: NoDaTeia[];
  fios: FioDaTeia[];
  presos: number;
  geradoEm: string | null;
}

const TIPOS = ['cria', 'conversa', 'comando'] as const;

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
  return {
    estado: estado === 'alerta' || estado === 'atencao' ? estado : 'tecendo',
    sol: texto(o.sol),
    nos,
    fios,
    presos: nos.filter((n) => n.saude === 'preso').length,
    geradoEm: texto(o.gerado_em),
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
