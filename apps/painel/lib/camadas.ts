'use client';

// Camadas da frota e o Manual de Bordo (backend em 2026-10-30, migration 20261030240000): cada agente tem camada (sol,
// diretor, gerente, agente, fabrica, worker), que vem em GET fleet, GET compute e no rádio. Os nomes da narrativa
// (Estações de comando, Cruzadores, Estaleiros, Drones...) vêm de GET manual-de-bordo e o Gabriel ainda pode trocá-los:
// a tela usa o que a API manda e só cai no nome padrão daqui enquanto ela não respondeu.
import { useEffect, useState } from 'react';
import { apiRequest, mensagemDeErro } from './http';
import { useEmDemonstracao } from './use-demo';

export const CAMADAS = ['sol', 'diretor', 'gerente', 'agente', 'fabrica', 'worker'] as const;
export type Camada = (typeof CAMADAS)[number];

export const ehCamada = (v: unknown): v is Camada => (CAMADAS as readonly string[]).includes(String(v));

/** Nome e narrativa padrão (iguais aos da API hoje), usados até a API responder. */
export const CAMADA_PADRAO: Record<Camada, { nome: string; narrativa: string }> = {
  sol: { nome: 'Sol', narrativa: 'O Vega: decide, conversa com o Gabriel e despacha.' },
  diretor: { nome: 'Diretores', narrativa: 'Estações de comando: os Grok Bots que orquestram, criam e operam os outros.' },
  gerente: { nome: 'Gerentes', narrativa: 'Cruzadores: os coders de desktop que tocam o trabalho de código.' },
  agente: { nome: 'Agentes', narrativa: 'Especialistas: agentes de função fixa.' },
  fabrica: { nome: 'Indústrias', narrativa: 'Estaleiros e fundições: máquinas que sobem, executam e somem.' },
  worker: { nome: 'Workers', narrativa: 'Drones: chats de navegador para tarefas curtas e baratas.' },
};

/** Cor de cada camada (rádio, fichas, rótulos). Tons da marca, um por camada. */
export const COR_DA_CAMADA: Record<Camada, string> = {
  sol: '#f5d0fe',
  diretor: '#c084fc',
  gerente: '#a5b4fc',
  agente: '#f0abfc',
  fabrica: '#fdba74',
  worker: '#67e8f9',
};

/** Ícone do lucide de cada camada. */
export const ICONE_DA_CAMADA: Record<Camada, 'Sun' | 'RadioTower' | 'Rocket' | 'Sparkles' | 'Factory' | 'Plane'> = {
  sol: 'Sun',
  diretor: 'RadioTower',
  gerente: 'Rocket',
  agente: 'Sparkles',
  fabrica: 'Factory',
  worker: 'Plane',
};

/** Mesma regra do banco (`painel._camada_do_agente`), para quando a camada não veio. */
export function camadaPeloTipo(tipo: string, onde?: string | null): Camada {
  if (tipo === 'panel_agent') return 'sol';
  if (tipo === 'grok_bot') return 'diretor';
  if (['claude_web', 'chatgpt_web', 'gemini_web', 'grok_web', 'deepseek_web', 'origin_web'].includes(tipo)) return 'worker';
  if (tipo === 'gpt' && onde === 'browser') return 'worker';
  if (['claude_code', 'antigravity', 'gpt', 'terminal'].includes(tipo)) return 'gerente';
  if (['cursor_cloud', 'colab', 'cloud_vm'].includes(tipo)) return 'fabrica';
  if (onde === 'browser') return 'worker';
  return 'agente';
}

export const camadaDe = (camada: unknown, tipo: string, onde?: string | null): Camada => (ehCamada(camada) ? camada : camadaPeloTipo(tipo, onde));

export interface CamadaDoManual {
  camada: Camada;
  nome: string;
  narrativa: string;
}

export interface FichaDoManual {
  slug: string;
  camada: Camada;
  nome: string;
  /** o nome na galáxia (Estaleiro de repositório, Drone de texto...) */
  narrativa: string | null;
  tipo: string | null;
  provedor: string | null;
  onde: string | null;
  conta: string | null;
  custo: string | null;
  paraQue: string[];
  naoUsar: string[];
  comoChamar: string | null;
  limites: string | null;
  status: 'homologado' | 'candidato' | 'fora';
}

export interface ManualDeBordo {
  camadas: CamadaDoManual[];
  itens: FichaDoManual[];
}

type Linha = Record<string, unknown>;
const obj = (v: unknown): Linha => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Linha) : {});
const txt = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const textos = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()) : txt(v) ? [txt(v)!] : []);
/** `limites` pode vir em texto ou em objeto (`{max: ..., janela: ...}`): vira uma linha legível. */
const linhaDe = (v: unknown): string | null => {
  if (typeof v === 'string') return txt(v);
  if (Array.isArray(v)) return textos(v).join(' · ') || null;
  const o = obj(v);
  const partes = Object.entries(o).map(([k, x]) => `${k.replace(/_/g, ' ')}: ${typeof x === 'string' || typeof x === 'number' ? x : JSON.stringify(x)}`);
  return partes.length ? partes.join(' · ') : null;
};

export function mapearManual(r: unknown): ManualDeBordo {
  const d = obj(r);
  const camadas = (Array.isArray(d.camadas) ? d.camadas.map(obj) : [])
    .filter((c) => ehCamada(c.camada))
    .map((c) => ({
      camada: c.camada as Camada,
      nome: txt(c.nome) ?? CAMADA_PADRAO[c.camada as Camada].nome,
      narrativa: txt(c.narrativa) ?? CAMADA_PADRAO[c.camada as Camada].narrativa,
    }));
  const itens = (Array.isArray(d.itens) ? d.itens.map(obj) : [])
    .filter((i) => ehCamada(i.camada) && txt(i.slug))
    .map(
      (i): FichaDoManual => ({
        slug: txt(i.slug)!,
        camada: i.camada as Camada,
        nome: txt(i.nome) ?? txt(i.slug)!,
        narrativa: txt(i.narrativa),
        tipo: txt(i.tipo),
        provedor: txt(i.provedor),
        onde: txt(i.onde),
        conta: txt(i.conta),
        custo: linhaDe(i.custo),
        paraQue: textos(i.para_que),
        naoUsar: textos(i.nao_usar),
        comoChamar: linhaDe(i.como_chamar),
        limites: linhaDe(i.limites),
        status: i.status === 'candidato' || i.status === 'fora' ? i.status : 'homologado',
      }),
    );
  return { camadas, itens };
}

/** Nome da camada: o da API quando já veio, senão o padrão. */
export function nomeDaCamada(c: Camada, manual: ManualDeBordo | null): string {
  return manual?.camadas.find((x) => x.camada === c)?.nome ?? CAMADA_PADRAO[c].nome;
}

/** O nome na galáxia da ferramenta (ficha do manual pelo tipo e, se houver, o provedor): "Estaleiro de repositório"... */
export function narrativaDoTipo(manual: ManualDeBordo | null, tipo: string, provedor?: string | null): string | null {
  const fichas = (manual?.itens ?? []).filter((i) => i.tipo === tipo && i.status !== 'fora');
  return (fichas.find((i) => provedor && i.provedor === provedor) ?? fichas[0])?.narrativa ?? null;
}

let cache: { em: number; dado: ManualDeBordo } | null = null;
/** a leitura em andamento: todos os selos da tela esperam a mesma (uma chamada só) */
let emVoo: Promise<ManualDeBordo> | null = null;

function lerManual(): Promise<ManualDeBordo> {
  if (cache && Date.now() - cache.em < 5 * 60_000) return Promise.resolve(cache.dado);
  if (!emVoo) {
    emVoo = apiRequest<unknown>('manual-de-bordo')
      .then((r) => {
        const dado = mapearManual(r);
        cache = { em: Date.now(), dado };
        return dado;
      })
      .finally(() => {
        emVoo = null;
      });
  }
  return emVoo;
}

/**
 * O Manual de Bordo (camadas e fichas). Uma leitura a cada 5 minutos, dividida entre as telas e os selos. Na
 * demonstração não chama a API (ficam os nomes padrão).
 */
export function useManualDeBordo(ligado = true): { manual: ManualDeBordo | null; carregando: boolean; erro: string | null } {
  const demo = useEmDemonstracao();
  const [manual, setManual] = useState<ManualDeBordo | null>(cache?.dado ?? null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(!cache && !demo);
  useEffect(() => {
    if (!ligado || demo) return;
    let vivo = true;
    lerManual().then(
      (dado) => {
        if (!vivo) return;
        setManual(dado);
        setErro(null);
        setCarregando(false);
      },
      (e: unknown) => {
        if (!vivo) return;
        setErro(mensagemDeErro(e));
        setCarregando(false);
      },
    );
    return () => {
      vivo = false;
    };
  }, [ligado, demo]);
  return { manual, carregando, erro };
}
