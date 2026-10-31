// Trilha da plataforma (pedido do Gabriel, 2026-10-30): o futuro de um mundo de videogame no meio do espaço. Várias
// trilhas geradas no Gemini (Lyria RealTime, scripts/pecas/musica_lyria.py) se revezam em toda a plataforma com
// transição suave; na Galáxia (/) toca o tema próprio dela. Liga sozinha no primeiro gesto (o navegador não deixa antes),
// com liga e desliga, próxima e volume guardados no aparelho. Os efeitos sonoros seguem em lib/sons.ts.
// Nunca repete uma faixa em menos de 4 horas no mesmo aparelho (Gabriel, 2026-10-30; em 2026-10-31 ele pediu "menos de
// 2 horas" e mais música por área, a janela de 4 h cobre os dois): além das cinco primeiras, as faixas geradas em lote
// (scripts/pecas/musica_em_lote.py, no Supabase Storage, lista em lib/trilhas-geradas.json) somam muito mais que isso,
// e o histórico do que tocou fica no aparelho. Cada área da plataforma (lib/trilha-areas.ts) toca as famílias de estilo
// dela; a galáxia também troca de faixa (o tema dela é uma das faixas da família `galaxia`).
import geradas from './trilhas-geradas.json';
import { AREA_GERAL, familiaDaFaixa, type AreaDaTrilha } from './trilha-areas';

export interface Faixa {
  id: string;
  nome: string;
  arquivo: string;
}

const P = '/painel/som';
export const TRILHAS: Faixa[] = [
  { id: 'cantina', nome: 'Cantina da nave', arquivo: `${P}/cantina.m4a` },
  { id: 'hangar', nome: 'Hangar lo-fi', arquivo: `${P}/hangar.m4a` },
  { id: 'hiperespaco', nome: 'Cruzeiro no hiperespaço', arquivo: `${P}/hiperespaco.m4a` },
  { id: 'ponte', nome: 'Ponte no turno da noite', arquivo: `${P}/ponte.m4a` },
  { id: 'fliperama', nome: 'Fliperama orbital', arquivo: `${P}/fliperama.m4a` },
  ...(geradas as { id: string; nome: string; url: string }[]).map((g) => ({ id: g.id, nome: g.nome, arquivo: g.url })),
];

/** Janela em que uma faixa não volta a tocar. */
export const JANELA_SEM_REPETIR_MS = 4 * 60 * 60 * 1000;
const CHAVE_DO_HISTORICO = 'sintetica:musica:tocadas';
export const TEMA_DA_GALAXIA: Faixa = { id: 'galaxia', nome: 'Tema da galáxia', arquivo: `${P}/galaxia.m4a` };

/** Todas as faixas que o tocador sorteia: as da plataforma e o tema da galáxia. */
export const TODAS_AS_FAIXAS: Faixa[] = [...TRILHAS, TEMA_DA_GALAXIA];

/** Corte do passa-baixa: aberto (música plena) e fechado (abafada, como ouvida através do portal). */
export const CORTE_ABERTO_HZ = 18000;
export const CORTE_FECHADO_HZ = 400;

/** Frequência de corte para o progresso (0–1) de `universo:aproximando`: cai em escala exponencial, que é como o ouvido sente. */
export function frequenciaDoFiltro(progresso: number): number {
  const p = Number.isFinite(progresso) ? Math.max(0, Math.min(1, progresso)) : 0;
  return CORTE_ABERTO_HZ * Math.pow(CORTE_FECHADO_HZ / CORTE_ABERTO_HZ, p);
}

const CHAVE = 'sintetica:musica';
const CHAVE_DO_VOLUME = 'sintetica:musica:volume';
const TRANSICAO_MS = 3500;
export const EVENTO = 'sintetica:musica-mudou';

export function musicaLigada(): boolean {
  try {
    return localStorage.getItem(CHAVE) !== 'off';
  } catch {
    return true;
  }
}

export function volumeDaMusica(): number {
  try {
    const v = localStorage.getItem(CHAVE_DO_VOLUME);
    return v === null ? 0.32 : Math.max(0, Math.min(1, Number(v) || 0));
  } catch {
    return 0.32;
  }
}

/**
 * A próxima faixa: sorteada entre as que não tocaram nas últimas 4 horas (nem a que acabou), com preferência pelas
 * famílias da área (a primeira pesa mais); sem nenhuma livre da área, qualquer livre; se todas tocaram (só com menos de
 * 4 horas de música), a que tocou há mais tempo.
 */
export function escolherProxima(
  historico: Record<string, number>,
  atual: string | null,
  agora: number = Date.now(),
  sortear: () => number = Math.random,
  faixas: readonly Faixa[] = TODAS_AS_FAIXAS,
  familias: readonly string[] = [],
): string {
  const candidatas = faixas.filter((f) => f.id !== atual);
  const livres = candidatas.filter((f) => {
    const quando = historico[f.id];
    return quando === undefined || agora - quando >= JANELA_SEM_REPETIR_MS;
  });
  const pesoDe = (f: Faixa) => {
    const i = familias.indexOf(familiaDaFaixa(f.id));
    return i < 0 ? 0 : familias.length - i;
  };
  const daArea = livres.filter((f) => pesoDe(f) > 0);
  const lote = daArea.length ? daArea : livres;
  if (lote.length) {
    const pesos = lote.map((f) => (daArea.length ? pesoDe(f) : 1));
    let r = sortear() * pesos.reduce((a, b) => a + b, 0);
    for (let i = 0; i < lote.length; i++) {
      r -= pesos[i]!;
      if (r < 0) return lote[i]!.id;
    }
    return lote[lote.length - 1]!.id;
  }
  return [...candidatas].sort((a, b) => (historico[a.id] ?? 0) - (historico[b.id] ?? 0))[0]!.id;
}

function lerHistorico(): Record<string, number> {
  try {
    const h = JSON.parse(localStorage.getItem(CHAVE_DO_HISTORICO) ?? '{}') as Record<string, number>;
    return h && typeof h === 'object' ? h : {};
  } catch {
    return {};
  }
}

function anotarNoHistorico(id: string, agora: number = Date.now()): void {
  try {
    const h = lerHistorico();
    h[id] = agora;
    // guarda só o que ainda conta (a janela das 4 horas)
    for (const k of Object.keys(h)) if (agora - h[k]! > JANELA_SEM_REPETIR_MS) delete h[k];
    localStorage.setItem(CHAVE_DO_HISTORICO, JSON.stringify(h));
  } catch {
    // vale só nesta tela
  }
}

/**
 * Nível da música (0–1) a partir dos bytes do AnalyserNode (`getByteFrequencyData`), olhando só os graves e médios
 * baixos, onde mora a batida. `pico` é a referência que se adapta ao volume da faixa (sobe na hora, desce devagar), de
 * modo que `--batida` use a faixa toda de 0 a 1 mesmo com o volume baixo. Devolve o nível e o novo pico.
 */
export function nivelDaBatida(bytes: ArrayLike<number>, pico: number): { nivel: number; pico: number } {
  const n = Math.min(bytes.length, 24);
  if (n === 0) return { nivel: 0, pico };
  let soma = 0;
  for (let i = 0; i < n; i++) soma += bytes[i]! / 255;
  const media = soma / n;
  const novoPico = Math.max(0.12, media, pico * 0.995);
  return { nivel: Math.max(0, Math.min(1, media / novoPico)), pico: novoPico };
}

function movimentoReduzido(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function escreverBatida(v: number): void {
  if (typeof document !== 'undefined') document.documentElement.style.setProperty('--batida', v.toFixed(2));
}

class Trilha {
  private analisador: AnalyserNode | null = null;
  private bytes: Uint8Array<ArrayBuffer> | null = null;
  private fontes = new WeakMap<HTMLAudioElement, MediaElementAudioSourceNode>();
  private laco = 0;
  private pico = 0.3;
  private tocando: HTMLAudioElement | null = null;
  private faixa: Faixa | null = null;
  private area: AreaDaTrilha = AREA_GERAL;
  private liberada = false;
  /** o rádio da galáxia está falando: a música desce para um terço */
  private abafada = false;
  /** Web Audio: toda faixa passa por um passa-baixa que fecha conforme um portal do /universo se aproxima */
  private ctx: AudioContext | null = null;
  private filtro: BiquadFilterNode | null = null;

  /** Fecha (progresso → 1) ou abre (0) o filtro, com suavização; sem Web Audio, nada acontece. */
  aproximar(progresso: number): void {
    const f = this.filtro;
    if (!f || !this.ctx) return;
    f.frequency.setTargetAtTime(frequenciaDoFiltro(progresso), this.ctx.currentTime, 0.25);
  }

  /** Cadeia única: faixa → passa-baixa → AnalyserNode (batida) → saída. */
  private prepararFiltro(): void {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    try {
      this.ctx = new AudioContext();
      this.filtro = this.ctx.createBiquadFilter();
      this.filtro.type = 'lowpass';
      this.filtro.Q.value = 0.8;
      this.filtro.frequency.value = CORTE_ABERTO_HZ;
      try {
        this.analisador = this.ctx.createAnalyser();
        this.analisador.fftSize = 256;
        this.analisador.smoothingTimeConstant = 0.6;
        this.bytes = new Uint8Array(this.analisador.frequencyBinCount);
        this.filtro.connect(this.analisador);
        this.analisador.connect(this.ctx.destination);
      } catch {
        // sem análise, --batida fica em 0; o filtro segue direto na saída
        this.analisador = null;
        this.bytes = null;
        this.filtro.connect(this.ctx.destination);
      }
    } catch {
      this.ctx = null;
      this.filtro = null;
    }
  }

  private alvo(): number {
    return volumeDaMusica() * (this.abafada ? 0.3 : 1);
  }

  /** Abaixa (ou devolve) a música enquanto o rádio de um corpo da galáxia fala. */
  abafar(sim: boolean): void {
    if (sim === this.abafada) return;
    this.abafada = sim;
    const a = this.tocando;
    if (!a) return;
    const de = a.volume;
    const para = this.alvo();
    const inicio = performance.now();
    const passo = () => {
      if (this.tocando !== a) return;
      const k = Math.min(1, (performance.now() - inicio) / 600);
      a.volume = de + (para - de) * k;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  estado(): { ligada: boolean; faixa: Faixa | null; volume: number; tocando: boolean; area: string } {
    return { ligada: musicaLigada(), faixa: this.faixa, volume: volumeDaMusica(), tocando: !!this.tocando && !this.tocando.paused, area: this.area.nome };
  }

  /** O primeiro gesto libera o áudio no navegador. */
  liberar(): void {
    if (this.liberada) return;
    this.liberada = true;
    this.prepararFiltro();
    if (this.ctx?.state === 'suspended') void this.ctx.resume().catch(() => undefined);
    this.aplicar();
  }

  private iniciarBatida(): void {
    if (this.laco || !this.analisador || !this.bytes || movimentoReduzido()) return;
    const analisador = this.analisador;
    const bytes = this.bytes;
    const passo = () => {
      if (movimentoReduzido() || !this.tocando || this.tocando.paused) {
        this.laco = 0;
        escreverBatida(0);
        return;
      }
      void this.ctx?.resume();
      analisador.getByteFrequencyData(bytes);
      const r = nivelDaBatida(bytes, this.pico);
      this.pico = r.pico;
      escreverBatida(r.nivel);
      this.laco = requestAnimationFrame(passo);
    };
    this.laco = requestAnimationFrame(passo);
  }

  /** A área da tela mudou: se a faixa tocando não é de uma família dela, entra outra, em transição suave. */
  definirArea(area: AreaDaTrilha): void {
    if (area.nome === this.area.nome && this.faixa) return;
    this.area = area;
    this.aplicar();
    this.avisar();
  }

  ligar(ligada: boolean): void {
    try {
      localStorage.setItem(CHAVE, ligada ? 'on' : 'off');
    } catch {
      // vale só nesta tela
    }
    if (ligada) this.aplicar();
    else {
      this.desvanecer(this.tocando, () => undefined);
      this.tocando = null;
      this.faixa = null;
      escreverBatida(0);
    }
    this.avisar();
  }

  volume(v: number): void {
    try {
      localStorage.setItem(CHAVE_DO_VOLUME, String(Math.max(0, Math.min(1, v))));
    } catch {
      // vale só nesta tela
    }
    if (this.tocando) this.tocando.volume = this.alvo();
    this.avisar();
  }

  proxima(): void {
    this.trocarPara(this.sortear());
  }

  private sortear(): Faixa {
    const id = escolherProxima(lerHistorico(), this.faixa?.id ?? null, Date.now(), Math.random, TODAS_AS_FAIXAS, this.area.familias);
    anotarNoHistorico(id);
    return TODAS_AS_FAIXAS.find((t) => t.id === id)!;
  }

  private aplicar(): void {
    if (!this.liberada || !musicaLigada() || typeof Audio === 'undefined') return;
    if (this.tocando && this.faixa && this.area.familias.includes(familiaDaFaixa(this.faixa.id))) {
      if (this.tocando.paused) void this.tocando.play().catch(() => undefined);
      return;
    }
    this.trocarPara(this.sortear());
  }

  private trocarPara(faixa: Faixa): void {
    const antigo = this.tocando;
    const novo = new Audio();
    // o Web Audio só entrega o som de arquivo de outra origem (Storage) se o pedido for CORS
    if (this.ctx && /^https?:\/\//.test(faixa.arquivo)) novo.crossOrigin = 'anonymous';
    novo.src = faixa.arquivo;
    if (this.ctx && this.filtro) {
      try {
        const fonte = this.ctx.createMediaElementSource(novo);
        fonte.connect(this.filtro);
        this.fontes.set(novo, fonte);
      } catch {
        // sem o filtro, a faixa toca direto
      }
    }
    novo.preload = 'auto';
    novo.volume = 0;
    novo.addEventListener('ended', () => {
      if (this.tocando === novo) this.trocarPara(this.sortear());
    });
    // a faixa passa para a próxima um pouco antes do fim, em transição
    novo.addEventListener('timeupdate', () => {
      if (this.tocando === novo && novo.duration && novo.duration - novo.currentTime < TRANSICAO_MS / 1000) {
        this.trocarPara(this.sortear());
      }
    });
    this.tocando = novo;
    this.faixa = faixa;
    void novo.play().then(
      () => {
        this.subir(novo);
        this.iniciarBatida();
      },
      () => undefined,
    );
    this.desvanecer(antigo, () => undefined);
    this.avisar();
  }

  private subir(a: HTMLAudioElement): void {
    const alvo = this.alvo();
    const inicio = performance.now();
    const passo = () => {
      if (this.tocando !== a) return;
      const k = Math.min(1, (performance.now() - inicio) / TRANSICAO_MS);
      a.volume = alvo * k;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }

  private desvanecer(a: HTMLAudioElement | null, fim: () => void): void {
    if (!a) return fim();
    const de = a.volume;
    const inicio = performance.now();
    const passo = () => {
      const k = Math.min(1, (performance.now() - inicio) / TRANSICAO_MS);
      a.volume = Math.max(0, de * (1 - k));
      if (k < 1) requestAnimationFrame(passo);
      else {
        a.pause();
        a.src = '';
        try {
          this.fontes.get(a)?.disconnect();
        } catch {
          // já solta
        }
        fim();
      }
    };
    requestAnimationFrame(passo);
  }

  private avisar(): void {
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(EVENTO));
  }
}

let unica: Trilha | null = null;

/** A trilha única da plataforma (uma só, seguindo de tela em tela). */
export function trilha(): Trilha {
  unica ??= new Trilha();
  return unica;
}
