// Rádio da frota (pedido do Gabriel, 2026-10-30): de muito perto de um corpo da galáxia, ouvir o rádio dele; numa nave,
// ouvir a conversa da rota entre quem manda e quem recebe. Falas curtas e humanas, como personagens no rádio (conteúdo
// real, conversa de gente). Quem escreve as falas é o Grok, o tempo todo, numa tabela própria do banco; a painel-api
// serve por GET radio/{slug} (o corpo) e GET radio/rota/{projeto} (a nave), contrato em docs/integracoes/painel-radio.md.
// Sem a rota no ar, a fala sai do dado real da frota (execução e últimas mensagens), encurtada e limpa por `humanizar`.
// A voz bate com a língua do texto: português com voz em português; sem ela, inglês (`texto_en`) com voz inglesa; sem
// nenhuma das duas, fala de droide e a legenda. Tudo passa por um rádio: squelch, chiado e a música abaixa.
import { ApiError, apiRequest } from './http';
import { ehCamada, type Camada } from './camadas';
import { contextoDeAudio, sonsLigados, volumeBase } from './sons';
import { trilha } from './trilha';
import { vozesEmPortugues } from './voz';

export interface Fala {
  /** camada de quem fala (sol, diretor, gerente, agente, fabrica, worker): cor e ícone do balão */
  quem: { slug: string; nome: string; papel: string | null; camada?: Camada | null };
  texto: string;
  textoEn: string | null;
}

export interface Transmissao {
  /** o corpo (slug do agente) ou a rota (`rota:<projeto>`) */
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
const txt = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);

export function mapearTransmissao(r: unknown, slug?: string): Transmissao {
  const d = obj(r);
  return {
    slug: slug ?? txt(d.slug) ?? '',
    geradoEm: txt(d.gerado_em),
    proximoEm: txt(d.proximo_em),
    novidade: d.novidade !== false,
    resumo: txt(d.resumo) ?? '',
    falas: (Array.isArray(d.falas) ? d.falas : [])
      .map((f) => {
        const ff = obj(f);
        const q = obj(ff.quem);
        return {
          quem: { slug: txt(q.slug) ?? '', nome: txt(q.nome) ?? 'Frota', papel: txt(q.papel), camada: ehCamada(q.camada) ? q.camada : null },
          texto: txt(ff.texto) ?? '',
          textoEn: txt(ff.texto_en),
        };
      })
      .filter((f) => f.texto),
    audioUrl: txt(d.audio_url),
  };
}

/**
 * Uma fala de rádio a partir de um texto técnico: a primeira frase, sem markdown, endereço, caminho, código nem
 * parênteses, até ~100 caracteres cortados na palavra. Vazio quando não sobra nada que se diga.
 */
export function humanizar(texto: string, limite = 100): string {
  let s = texto
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\S*[\\/]\S*/g, ' ')
    .replace(/\b[0-9a-f]{7,40}\b/gi, ' ')
    .replace(/[*_#>|~]/g, ' ')
    .replace(/^\s*(\d+[).]|[-•])\s+/gm, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  // cabeçalho curto antes de dois-pontos ("Rodada 7 — Testes da frota: ...") não se fala
  const cabecalho = s.match(/^[^.!?]{3,45}?:\s+/)?.[0];
  if (cabecalho && s.length - cabecalho.length >= 12) s = s.slice(cabecalho.length);
  const frase = s.match(/^.+?[.!?](\s|$)/)?.[0]?.trim();
  if (frase && frase.length >= 12) s = frase;
  s = s.replace(/\s+([,.;:!?])/g, '$1').replace(/[,;:]$/, '');
  if (s.length > limite) {
    // corta numa vírgula (a frase fecha); sem vírgula boa, na palavra com reticências
    const virgula = s.slice(0, limite).lastIndexOf(', ');
    s = virgula >= 40 ? `${s.slice(0, virgula)}.` : `${s.slice(0, limite).replace(/\s+\S*$/, '').replace(/[,;:]$/, '')}…`;
  }
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return s.length >= 4 ? s : '';
}

const nomeCurto = (nome: string) => nome.replace(/^(bot|agente|sessão)\s+(de|da|do)\s+/i, '').trim() || nome;

interface AgenteDoRadio {
  slug: string;
  nome: string;
  papel: string | null;
  camada?: Camada | null;
  execucao: { resumo: string | null } | null;
  ultimaMensagem: { volta: boolean; texto: string; em?: string } | null;
}

/** Transmissão de reserva do corpo, só com o dado real dele (sem a rota do rádio no ar). */
export function transmissaoDoDado(a: AgenteDoRadio): Transmissao | null {
  const fonte = a.execucao?.resumo ?? (a.ultimaMensagem?.volta ? a.ultimaMensagem.texto : null);
  const frase = fonte ? humanizar(fonte) : '';
  if (!frase) return null;
  return {
    slug: a.slug,
    geradoEm: null,
    proximoEm: null,
    novidade: true,
    resumo: frase,
    falas: [{ quem: { slug: a.slug, nome: nomeCurto(a.nome), papel: a.papel, ...(a.camada ? { camada: a.camada } : {}) }, texto: frase, textoEn: null }],
    audioUrl: null,
  };
}

/**
 * Transmissão de reserva da nave: a conversa real da rota, das últimas mensagens dos agentes do projeto (ida = o Vega
 * pedindo, volta = o agente respondendo), da mais antiga para a mais nova, até 4 falas.
 */
export function transmissaoDaRota(projeto: string, agentes: AgenteDoRadio[], agora = Date.now(), minutos = 30): Transmissao | null {
  const limite = agora - minutos * 60_000;
  const falas = agentes
    .filter((a) => a.ultimaMensagem && (!a.ultimaMensagem.em || Date.parse(a.ultimaMensagem.em) >= limite))
    .sort((x, y) => Date.parse(x.ultimaMensagem!.em ?? '') - Date.parse(y.ultimaMensagem!.em ?? ''))
    .slice(-4)
    .map((a) => {
      const m = a.ultimaMensagem!;
      const quem = m.volta
        ? { slug: a.slug, nome: nomeCurto(a.nome), papel: a.papel, ...(a.camada ? { camada: a.camada } : {}) }
        : { slug: 'vega', nome: 'Vega', papel: null, camada: 'sol' as const };
      return { quem, texto: humanizar(m.texto), textoEn: null };
    })
    .filter((f) => f.texto);
  if (!falas.length) return null;
  return { slug: `rota:${projeto}`, geradoEm: null, proximoEm: null, novidade: true, resumo: falas[falas.length - 1]!.texto, falas, audioUrl: null };
}

/** Janela pedida à rota: o último boletim da última hora (cada boletim toca uma vez; o Grok grava a cada ciclo com tráfego). */
export const JANELA_DO_RADIO_MIN = 60;

const cache = new Map<string, { t: Transmissao; ate: number }>();
const rotaAusente = new Set<string>();

async function buscar(caminho: string, chave: string, reserva: () => Transmissao | null): Promise<Transmissao | null> {
  const c = cache.get(chave);
  if (c && c.ate > Date.now()) return c.t.falas.length ? c.t : null;
  const familia = caminho.split('/')[1]?.startsWith('rota') ? 'rota' : 'corpo';
  if (!rotaAusente.has(familia)) {
    try {
      const t = mapearTransmissao(await apiRequest<unknown>(caminho), chave);
      if (t.falas.length) {
        cache.set(chave, { t, ate: t.proximoEm ? Date.parse(t.proximoEm) : Date.now() + 5 * 60_000 });
        return t;
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) rotaAusente.add(familia);
    }
  }
  const t = reserva();
  if (t) cache.set(chave, { t, ate: Date.now() + 5 * 60_000 });
  return t;
}

/** O boletim do corpo (com cache até o próximo). `null` = nada a dizer. */
export function buscarTransmissao(slug: string, reserva: () => Transmissao | null): Promise<Transmissao | null> {
  return buscar(`radio/${encodeURIComponent(slug)}?minutes=${JANELA_DO_RADIO_MIN}`, slug, reserva);
}

/** A conversa da nave na rota do projeto. */
export function buscarConversaDaRota(projeto: string, reserva: () => Transmissao | null): Promise<Transmissao | null> {
  return buscar(`radio/rota/${encodeURIComponent(projeto)}?minutes=${JANELA_DO_RADIO_MIN}`, `rota:${projeto}`, reserva);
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

/** O clique do squelch: um bipe de rádio e um sopro de chiado. */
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

/** Fala de droide: frases de bipes FM na cadência da fala (quando não há voz na língua do texto). Devolve segundos. */
function falaDeDroide(ctx: AudioContext, texto: string, tom: number): number {
  const dur = Math.min(3.2, Math.max(1, texto.length * 0.032));
  const base = [620, 820, 520, 980][tom % 4]!;
  let t = ctx.currentTime + 0.03;
  const fim = t + dur;
  const v = volumeBase() * 0.5;
  while (t < fim) {
    const o = ctx.createOscillator();
    const m = ctx.createOscillator();
    const mg = ctx.createGain();
    const g = ctx.createGain();
    const f = base * (0.75 + Math.random() * 0.9);
    const d = 0.04 + Math.random() * 0.09;
    o.type = Math.random() < 0.5 ? 'sine' : 'triangle';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * (Math.random() < 0.5 ? 1.35 : 0.72), t + d);
    m.frequency.value = f * 1.5;
    mg.gain.value = f * 0.35;
    m.connect(mg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    m.start(t);
    o.stop(t + d + 0.02);
    m.stop(t + d + 0.02);
    t += d + (Math.random() < 0.18 ? 0.12 : 0.025);
  }
  return dur;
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
  for (let i = 0; i < 1024; i++) curva[i] = Math.tanh(2.2 * ((i / 1023) * 2 - 1));
  sat.curve = curva;
  const g = ctx.createGain();
  g.gain.value = 0.9;
  fonte.connect(graves).connect(agudos).connect(sat).connect(g).connect(ctx.destination);
}

/** As vozes do navegador já carregadas (o Chrome carrega depois; espera até 1 s). */
function vozesProntas(voz: SpeechSynthesis): Promise<SpeechSynthesisVoice[]> {
  const ja = voz.getVoices();
  if (ja.length) return Promise.resolve(ja);
  return new Promise((ok) => {
    const fim = () => ok(voz.getVoices());
    voz.addEventListener('voiceschanged', fim, { once: true });
    window.setTimeout(fim, 1000);
  });
}

const ehDa = (lang: string, prefixo: string) => lang.toLowerCase().replace('_', '-').startsWith(prefixo);

/** Em que língua a transmissão sai: a voz sempre bate com o texto. Exportado para teste. */
export function escolherLingua(t: Pick<Transmissao, 'falas'>, vozes: readonly { lang: string }[]): 'pt' | 'en' | 'droide' {
  if (vozes.some((v) => ehDa(v.lang, 'pt'))) return 'pt';
  if (vozes.some((v) => ehDa(v.lang, 'en')) && t.falas.length && t.falas.every((f) => f.textoEn)) return 'en';
  return 'droide';
}

export interface Reproducao {
  parar: () => void;
}

/**
 * Toca a transmissão no rádio e avisa qual fala está no ar (para a legenda, sempre em português). Com áudio da rota, o
 * áudio passa pela cadeia de rádio; sem ele, cada fala sai na voz do navegador na língua certa, um tom por personagem,
 * ou em fala de droide quando não há voz para a língua do texto.
 */
export function tocarTransmissao(t: Transmissao, aoFalar: (i: number | null) => void): Reproducao {
  const ctx = sonsLigados() ? contextoDeAudio() : null;
  let parado = false;
  const relogios: number[] = [];
  const depois = (fn: () => void, ms: number) => relogios.push(window.setTimeout(fn, ms));
  const fim = () => {
    if (parado) return;
    parado = true;
    relogios.forEach((r) => window.clearTimeout(r));
    if (ctx) squelch(ctx, false);
    trilha().abafar(false);
    aoFalar(null);
  };
  trilha().abafar(true);
  if (ctx) squelch(ctx, true);

  if (t.audioUrl && ctx) {
    // o áudio vem para um blob local: a cadeia de rádio só funciona com áudio da mesma origem; sem conseguir baixar,
    // toca direto (sem o filtro, com o squelch em volta)
    const el = new Audio();
    let local: string | null = null;
    const n = Math.max(t.falas.length, 1);
    el.addEventListener('timeupdate', () => {
      if (el.duration) aoFalar(Math.min(n - 1, Math.floor((el.currentTime / el.duration) * n)));
    });
    el.addEventListener('ended', fim);
    el.addEventListener('error', fim);
    aoFalar(0);
    void fetch(t.audioUrl)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((b) => {
        local = URL.createObjectURL(b);
        el.src = local;
        try {
          cadeiaDeRadio(ctx, el);
        } catch {
          // sem a cadeia, toca direto
        }
      })
      .catch(() => {
        el.src = t.audioUrl!;
      })
      .then(() => (parado ? undefined : el.play()))
      .catch(fim);
    return {
      parar: () => {
        el.pause();
        if (local) URL.revokeObjectURL(local);
        fim();
      },
    };
  }

  // sem os efeitos ligados, só a legenda (nada de voz solta)
  const voz = ctx && typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : undefined;
  const tons = new Map<string, number>();
  const tomDe = (slug: string) => {
    if (!tons.has(slug)) tons.set(slug, tons.size);
    return tons.get(slug)!;
  };

  void (voz ? vozesProntas(voz) : Promise.resolve([] as SpeechSynthesisVoice[])).then((todas) => {
    if (parado) return;
    const lingua = escolherLingua(t, todas);
    const vozes = lingua === 'pt' ? vozesEmPortugues() : todas.filter((v) => ehDa(v.lang, 'en'));
    const falar = (i: number) => {
      if (parado) return;
      if (i >= t.falas.length) return fim();
      const f = t.falas[i]!;
      const k = tomDe(f.quem.slug);
      aoFalar(i);
      const proxima = () => {
        if (ctx) chiado(ctx, 0.12, volumeBase() * 0.5);
        depois(() => falar(i + 1), 320);
      };
      if (lingua === 'droide' || !voz) {
        const dur = ctx ? falaDeDroide(ctx, f.texto, k) : 0;
        // a legenda fica um pouco mais que o som, para dar tempo de ler
        depois(proxima, Math.max(dur * 1000, 1600, f.texto.length * 55));
        return;
      }
      const u = new SpeechSynthesisUtterance(lingua === 'en' ? f.textoEn! : f.texto);
      u.lang = lingua === 'en' ? 'en-US' : 'pt-BR';
      if (vozes.length) u.voice = vozes[k % vozes.length]!;
      u.pitch = [0.9, 1.12, 1, 0.8][k % 4]!;
      u.rate = 1.04;
      u.volume = 0.9;
      u.onend = proxima;
      u.onerror = proxima;
      voz.speak(u);
    };
    depois(() => falar(0), 220);
  });
  return {
    parar: () => {
      voz?.cancel();
      fim();
    },
  };
}
