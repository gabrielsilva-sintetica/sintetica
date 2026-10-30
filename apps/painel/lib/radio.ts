// Rádio da frota (pedido do Gabriel, 2026-10-30): de muito perto de um corpo da galáxia, ouvir o rádio dele — um resumo
// executivo dos últimos minutos em estilo de radio chatter, com os agentes falando como personagens. A transmissão vem de
// GET radio/{slug} (painel-api: texto no Gemini Flash e voz no Gemini TTS, nível gratuito, cache de 5 min; contrato em
// docs/integracoes/painel-radio.md). Enquanto a rota não existir, a transmissão sai do dado real da frota (a execução e a
// última mensagem do agente) e a voz é a do navegador. O som passa por um rádio de verdade: banda de telefone, saturação,
// chiado e o clique do squelch; a música abaixa enquanto o rádio fala.
import { ApiError, apiRequest } from './http';
import { contextoDeAudio, sonsLigados, volumeBase } from './sons';
import { trilha } from './trilha';
import { vozesEmPortugues } from './voz';

export interface Fala {
  quem: { slug: string; nome: string; papel: string | null };
  texto: string;
}

export interface Transmissao {
  slug: string;
  geradoEm: string | null;
  proximoEm: string | null;
  novidade: boolean;
  resumo: string;
  falas: Fala[];
  audioUrl: string | null;
}

type Linha = Record<string, unknown>;
const obj = (v: unknown): Linha => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Linha) : {});
const txt = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);

export function mapearTransmissao(r: unknown): Transmissao {
  const d = obj(r);
  return {
    slug: txt(d.slug) ?? '',
    geradoEm: txt(d.gerado_em),
    proximoEm: txt(d.proximo_em),
    novidade: d.novidade !== false,
    resumo: txt(d.resumo) ?? '',
    falas: (Array.isArray(d.falas) ? d.falas : []).map((f) => {
      const ff = obj(f);
      const q = obj(ff.quem);
      return { quem: { slug: txt(q.slug) ?? '', nome: txt(q.nome) ?? 'Frota', papel: txt(q.papel) }, texto: txt(ff.texto) ?? '' };
    }).filter((f) => f.texto),
    audioUrl: txt(d.audio_url),
  };
}

/** Transmissão de reserva, só com o dado real do agente (sem a rota do rádio no ar). */
export function transmissaoDoDado(a: {
  slug: string;
  nome: string;
  papel: string | null;
  execucao: { resumo: string | null } | null;
  ultimaMensagem: { volta: boolean; texto: string } | null;
  pai: { slug: string; nome: string; papel: string | null } | null;
}): Transmissao | null {
  const resumo = a.execucao?.resumo ?? (a.ultimaMensagem?.volta ? a.ultimaMensagem.texto : null);
  if (!resumo) return null;
  const quem = { slug: a.slug, nome: a.nome, papel: a.papel };
  const destino = a.pai?.nome ?? 'Vega';
  const curto = resumo.length > 220 ? `${resumo.slice(0, 217).trimEnd()}…` : resumo;
  return {
    slug: a.slug,
    geradoEm: null,
    proximoEm: null,
    novidade: true,
    resumo: curto,
    falas: [{ quem, texto: `${a.nome} para ${destino}: ${curto} Câmbio.` }],
    audioUrl: null,
  };
}

const cache = new Map<string, { t: Transmissao; ate: number }>();
let rotaAusente = false;

/** A transmissão do corpo (com cache até o próximo boletim). `null` = nada a dizer (ou rota fora e sem dado). */
export async function buscarTransmissao(slug: string, reserva: () => Transmissao | null): Promise<Transmissao | null> {
  const c = cache.get(slug);
  if (c && c.ate > Date.now()) return c.t;
  if (!rotaAusente) {
    try {
      const t = mapearTransmissao(await apiRequest<unknown>(`radio/${encodeURIComponent(slug)}?minutes=5`));
      cache.set(slug, { t, ate: t.proximoEm ? Date.parse(t.proximoEm) : Date.now() + 5 * 60_000 });
      return t.falas.length || t.resumo ? t : null;
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) rotaAusente = true;
    }
  }
  const t = reserva();
  if (t) cache.set(slug, { t, ate: Date.now() + 5 * 60_000 });
  return t;
}

// ---------------------------------------------------------------- o som de rádio

function chiado(ctx: AudioContext, dur: number, vol: number): void {
  const n = Math.floor(ctx.sampleRate * dur);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
  const s = ctx.createBufferSource();
  s.buffer = b;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1800;
  f.Q.value = 0.7;
  const g = ctx.createGain();
  g.gain.value = vol;
  s.connect(f).connect(g).connect(ctx.destination);
  s.start();
}

/** O clique do squelch: estalo curto, um bipe de rádio e um sopro de chiado. */
function squelch(ctx: AudioContext, abrindo: boolean): void {
  const t = ctx.currentTime + 0.005;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(abrindo ? 1250 : 980, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumeBase() * 0.7, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + 0.1);
  chiado(ctx, 0.18, volumeBase() * 0.8);
}

/** Cadeia de rádio para um <audio>: banda de telefone e saturação leve. */
function cadeiaDeRadio(ctx: AudioContext, el: HTMLAudioElement): void {
  const fonte = ctx.createMediaElementSource(el);
  const graves = ctx.createBiquadFilter();
  graves.type = 'highpass';
  graves.frequency.value = 320;
  const agudos = ctx.createBiquadFilter();
  agudos.type = 'lowpass';
  agudos.frequency.value = 3400;
  const sat = ctx.createWaveShaper();
  const curva = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) {
    const x = (i / 1023) * 2 - 1;
    curva[i] = Math.tanh(2.2 * x);
  }
  sat.curve = curva;
  const g = ctx.createGain();
  g.gain.value = 0.9;
  fonte.connect(graves).connect(agudos).connect(sat).connect(g).connect(ctx.destination);
}

export interface Reproducao {
  parar: () => void;
}

/**
 * Toca a transmissão no rádio e avisa qual fala está no ar (para a legenda). Com áudio da rota, o áudio passa pela cadeia
 * de rádio; sem ele, cada fala sai na voz do navegador (pt-BR), um tom diferente por personagem, com o squelch em volta.
 */
export function tocarTransmissao(t: Transmissao, aoFalar: (i: number | null) => void): Reproducao {
  const ctx = sonsLigados() ? contextoDeAudio() : null;
  let parado = false;
  const fim = () => {
    if (parado) return;
    parado = true;
    if (ctx) squelch(ctx, false);
    trilha().abafar(false);
    aoFalar(null);
  };
  trilha().abafar(true);
  if (ctx) squelch(ctx, true);

  if (t.audioUrl && ctx) {
    const el = new Audio(t.audioUrl);
    el.crossOrigin = 'anonymous';
    try {
      cadeiaDeRadio(ctx, el);
    } catch {
      // sem a cadeia, toca direto
    }
    const n = Math.max(t.falas.length, 1);
    el.addEventListener('timeupdate', () => {
      if (el.duration) aoFalar(Math.min(n - 1, Math.floor((el.currentTime / el.duration) * n)));
    });
    el.addEventListener('ended', fim);
    el.addEventListener('error', fim);
    void el.play().catch(fim);
    aoFalar(0);
    return {
      parar: () => {
        el.pause();
        fim();
      },
    };
  }

  const voz = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  if (!voz) {
    aoFalar(0);
    const tempo = window.setTimeout(fim, 4000 + t.falas.length * 2500);
    return { parar: () => (window.clearTimeout(tempo), fim()) };
  }
  const vozes = vozesEmPortugues();
  const tons = new Map<string, number>();
  const falar = (i: number) => {
    if (parado) return;
    if (i >= t.falas.length) return fim();
    const f = t.falas[i]!;
    if (!tons.has(f.quem.slug)) tons.set(f.quem.slug, tons.size);
    const k = tons.get(f.quem.slug)!;
    const u = new SpeechSynthesisUtterance(f.texto);
    u.lang = 'pt-BR';
    if (vozes.length) u.voice = vozes[k % vozes.length]!;
    u.pitch = [0.85, 1.15, 1, 0.7][k % 4]!;
    u.rate = 1.08;
    u.volume = 0.9;
    u.onend = () => {
      if (ctx) chiado(ctx, 0.12, volumeBase() * 0.5);
      window.setTimeout(() => falar(i + 1), 260);
    };
    u.onerror = () => falar(i + 1);
    aoFalar(i);
    voz.speak(u);
  };
  window.setTimeout(() => falar(0), 220);
  return {
    parar: () => {
      voz.cancel();
      fim();
    },
  };
}
