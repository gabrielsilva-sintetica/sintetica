'use client';

// Ditado para o Vega: o microfone vira texto em pt-BR. Dois caminhos (ver lib/voz.ts):
// 1. "navegador": SpeechRecognition do Chrome/Edge, com o texto aparecendo enquanto o Gabriel fala.
// 2. "gravacao": MediaRecorder grava e a rota /api/voz/transcrever (Gemini) devolve o texto ao parar.
//    Vale onde o reconhecimento não existe (Safari, iPhone, Firefox) e quando ele falha por rede nesta aba.
// Enquanto ouve, o Vega fica no estado "ouvindo", os sons do microfone tocam e a onda mostra o nível da voz.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useVega } from '@painel/vega';
import { tocarSom } from './sons';
import { pararDeFalar } from './voz';

export type ModoDoDitado = 'navegador' | 'gravacao';
export type EstadoDoDitado = 'parado' | 'ouvindo' | 'transcrevendo';

export const BARRAS_DA_ONDA = 24;
const LIMITE_DA_GRAVACAO_MS = 120_000;
const QUADRO_DA_ONDA_MS = 60;

// O mínimo do SpeechRecognition que usamos (não está no lib.dom do TypeScript).
interface ResultadoDeFala {
  readonly isFinal: boolean;
  readonly 0: { readonly transcript: string };
}
interface EventoDeResultado {
  readonly results: ArrayLike<ResultadoDeFala>;
}
interface Reconhecimento {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: EventoDeResultado) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onspeechstart: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type ConstrutorDeReconhecimento = new () => Reconhecimento;

// Se o reconhecimento do navegador falhou por rede ou serviço, o resto da aba usa a gravação.
let reconhecimentoFalhou = false;

function construtorDoReconhecimento(): ConstrutorDeReconhecimento | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: ConstrutorDeReconhecimento; webkitSpeechRecognition?: ConstrutorDeReconhecimento };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function gravacaoDisponivel(): boolean {
  return typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
}

function celular(): boolean {
  return typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

/** Qual caminho este aparelho usa (null = nenhum: sem microfone neste navegador). */
export function modoDoDitado(): ModoDoDitado | null {
  if (construtorDoReconhecimento() && !reconhecimentoFalhou) return 'navegador';
  if (gravacaoDisponivel()) return 'gravacao';
  return null;
}

/** Junta o que já foi fechado com o que ainda está sendo dito (exportado para teste). */
export function juntarTexto(...partes: string[]): string {
  return partes
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s{2,}/g, ' ');
}

/** Mensagem curta para cada erro do microfone (exportado para teste). */
export function mensagemDoErroDoMicrofone(codigo: string): string | null {
  switch (codigo) {
    case 'not-allowed':
    case 'NotAllowedError':
    case 'SecurityError':
      return 'O navegador bloqueou o microfone. Libere o microfone para este site no cadeado da barra de endereço e toque de novo.';
    case 'audio-capture':
    case 'NotFoundError':
    case 'NotReadableError':
      return 'Não achei um microfone livre neste aparelho.';
    case 'no-speech':
      return 'Não ouvi nada. Toque no microfone e fale de novo.';
    case 'aborted':
      return null;
    default:
      return 'O microfone falhou. Toque de novo para tentar.';
  }
}

function tipoDaGravacao(): string | undefined {
  const tipos = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return tipos.find((t) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t));
}

/** Também usada para arquivo de áudio enviado (área Proposta do CRM): o arquivo é um Blob com Content-Type de áudio. */
export async function transcreverGravacao(audio: Blob): Promise<string> {
  const r = await fetch('/api/voz/transcrever', {
    method: 'POST',
    headers: { 'Content-Type': audio.type || 'audio/webm' },
    body: audio,
    credentials: 'same-origin',
  });
  const corpo = (await r.json().catch(() => null)) as { texto?: string; error?: { message?: string } } | null;
  if (!r.ok) throw new Error(corpo?.error?.message ?? `A transcrição falhou (HTTP ${r.status}).`);
  return corpo?.texto ?? '';
}

interface OpcoesDoDitado {
  /** O texto até agora (fechado + provisório), enquanto o Gabriel fala. */
  aoParcial?: (texto: string) => void;
  /** O texto final ao parar (vazio quando nada foi entendido). */
  aoTerminar: (texto: string) => void;
  /**
   * Conversa por voz: para sozinho depois deste silêncio (ms) quando o Gabriel já falou, e em 8 s se ninguém falar.
   * Sem isto, o microfone só para no toque.
   */
  fimPorSilencioMs?: number;
}

/** Nível da onda (0 a 1) acima do qual conta como voz, para o fim por silêncio. */
const NIVEL_DE_VOZ = 0.14;
const ESPERA_SEM_FALA_MS = 8000;

export function useDitado({ aoParcial, aoTerminar, fimPorSilencioMs }: OpcoesDoDitado) {
  const vega = useVega();
  const [estado, setEstado] = useState<EstadoDoDitado>('parado');
  const [niveis, setNiveis] = useState<number[]>(() => Array(BARRAS_DA_ONDA).fill(0));
  const [erro, setErro] = useState<string | null>(null);
  const [modo, setModo] = useState<ModoDoDitado | null>(null);

  const callbacks = useRef({ aoParcial, aoTerminar, fimPorSilencioMs });
  callbacks.current = { aoParcial, aoTerminar, fimPorSilencioMs };
  const pararRef = useRef<() => void>(() => undefined);
  const vegaRef = useRef(vega);
  vegaRef.current = vega;

  const sessao = useRef<{
    reconhecimento?: Reconhecimento;
    gravador?: MediaRecorder;
    fluxo?: MediaStream;
    audio?: AudioContext;
    quadro?: number;
    limite?: number;
    falando?: boolean;
    /** fim por silêncio: quando começou, se já ouviu voz e quando foi o último som de voz (performance.now) */
    inicio?: number;
    ouviuVoz?: boolean;
    ultimoSom?: number;
    texto: string;
    terminou: boolean;
  } | null>(null);

  useEffect(() => setModo(modoDoDitado()), []);

  const soltarRecursos = useCallback(() => {
    const s = sessao.current;
    if (!s) return;
    if (s.quadro) cancelAnimationFrame(s.quadro);
    if (s.limite) window.clearTimeout(s.limite);
    s.fluxo?.getTracks().forEach((t) => t.stop());
    void s.audio?.close().catch(() => undefined);
    s.fluxo = undefined;
    s.audio = undefined;
    setNiveis(Array(BARRAS_DA_ONDA).fill(0));
  }, []);

  const terminar = useCallback(
    (texto: string, mensagemDeErro: string | null = null) => {
      const s = sessao.current;
      if (!s || s.terminou) return;
      s.terminou = true;
      soltarRecursos();
      sessao.current = null;
      vegaRef.current.limpar('ouvindo');
      vegaRef.current.limpar('pensando');
      setEstado('parado');
      if (mensagemDeErro) {
        setErro(mensagemDeErro);
        vegaRef.current.sinalizar('erro', 2500);
        tocarSom('erro');
      } else {
        tocarSom('ouvido');
      }
      callbacks.current.aoTerminar(texto.trim());
    },
    [soltarRecursos],
  );

  /** Liga a onda ao nível real do microfone; sem fluxo (celular no modo navegador), a onda segue a fala detectada. */
  const animarOnda = useCallback((fluxo: MediaStream | null) => {
    const s = sessao.current;
    if (!s) return;
    let analisador: AnalyserNode | null = null;
    let dados: Uint8Array<ArrayBuffer> | null = null;
    if (fluxo) {
      try {
        const ctx = new AudioContext();
        const fonte = ctx.createMediaStreamSource(fluxo);
        analisador = ctx.createAnalyser();
        analisador.fftSize = 512;
        fonte.connect(analisador);
        dados = new Uint8Array(analisador.fftSize);
        s.audio = ctx;
      } catch {
        analisador = null;
      }
    }
    let ultimo = 0;
    const passo = (agora: number) => {
      const atual = sessao.current;
      if (!atual || atual.terminou) return;
      if (agora - ultimo >= QUADRO_DA_ONDA_MS) {
        ultimo = agora;
        let nivel: number;
        if (analisador && dados) {
          analisador.getByteTimeDomainData(dados);
          let soma = 0;
          for (let i = 0; i < dados.length; i++) {
            const v = (dados[i]! - 128) / 128;
            soma += v * v;
          }
          nivel = Math.min(1, Math.sqrt(soma / dados.length) * 4.5);
        } else {
          nivel = atual.falando ? 0.25 + Math.random() * 0.6 : 0.04 + Math.random() * 0.05;
        }
        setNiveis((n) => [...n.slice(1), nivel]);
        const fim = callbacks.current.fimPorSilencioMs;
        if (fim) {
          if (analisador && nivel > NIVEL_DE_VOZ) {
            atual.ouviuVoz = true;
            atual.ultimoSom = agora;
          }
          const calado = atual.ouviuVoz ? agora - (atual.ultimoSom ?? agora) > fim : agora - (atual.inicio ?? agora) > ESPERA_SEM_FALA_MS;
          if (calado) {
            pararRef.current();
            return;
          }
        }
      }
      atual.quadro = requestAnimationFrame(passo);
    };
    s.quadro = requestAnimationFrame(passo);
  }, []);

  const iniciarNavegador = useCallback(
    async (Construtor: ConstrutorDeReconhecimento) => {
      const s = sessao.current!;
      const rec = new Construtor();
      rec.lang = 'pt-BR';
      // No Android o modo contínuo repete as frases; lá cada toque vale uma fala.
      rec.continuous = !celular();
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      let fechado = '';
      rec.onspeechstart = () => {
        if (sessao.current) sessao.current.falando = true;
      };
      rec.onresult = (e) => {
        let provisorio = '';
        fechado = '';
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i]!;
          if (r.isFinal) fechado += ` ${r[0].transcript}`;
          else provisorio += ` ${r[0].transcript}`;
        }
        const atual = sessao.current;
        if (!atual) return;
        atual.falando = true;
        // sem o nível do microfone (celular), a fala reconhecida conta como voz para o fim por silêncio
        atual.ouviuVoz = true;
        atual.ultimoSom = performance.now();
        atual.texto = juntarTexto(fechado, provisorio);
        callbacks.current.aoParcial?.(atual.texto);
      };
      rec.onerror = (e) => {
        if (e.error === 'network' || e.error === 'service-not-allowed' || e.error === 'language-not-supported') {
          reconhecimentoFalhou = true;
          setModo(modoDoDitado());
          terminar(
            sessao.current?.texto ?? '',
            gravacaoDisponivel() ? 'O reconhecimento deste navegador falhou. Agora gravo e transcrevo pelo painel: toque e fale de novo.' : 'O reconhecimento deste navegador falhou.',
          );
          return;
        }
        terminar(sessao.current?.texto ?? '', sessao.current?.texto ? null : mensagemDoErroDoMicrofone(e.error));
      };
      rec.onend = () => terminar(sessao.current?.texto ?? '');
      s.reconhecimento = rec;
      rec.start();
      // A onda com o nível real; no celular o microfone fica só com o reconhecimento (dividir trava o Android).
      let fluxo: MediaStream | null = null;
      if (!celular() && navigator.mediaDevices?.getUserMedia) {
        fluxo = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
        if (!sessao.current || sessao.current !== s) {
          fluxo?.getTracks().forEach((t) => t.stop());
          return;
        }
        s.fluxo = fluxo ?? undefined;
      }
      animarOnda(fluxo);
    },
    [animarOnda, terminar],
  );

  const iniciarGravacao = useCallback(async () => {
    const s = sessao.current!;
    const fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    if (sessao.current !== s) {
      fluxo.getTracks().forEach((t) => t.stop());
      return;
    }
    s.fluxo = fluxo;
    const tipo = tipoDaGravacao();
    const gravador = new MediaRecorder(fluxo, tipo ? { mimeType: tipo } : undefined);
    const pedacos: Blob[] = [];
    gravador.ondataavailable = (e) => {
      if (e.data.size > 0) pedacos.push(e.data);
    };
    gravador.onstop = () => {
      const atual = sessao.current;
      if (!atual || atual.terminou) return;
      soltarRecursos();
      const audio = new Blob(pedacos, { type: gravador.mimeType || tipo || 'audio/webm' });
      if (audio.size < 1200) {
        terminar('', mensagemDoErroDoMicrofone('no-speech'));
        return;
      }
      setEstado('transcrevendo');
      vegaRef.current.limpar('ouvindo');
      vegaRef.current.sinalizar('pensando', 30000);
      transcreverGravacao(audio)
        .then((texto) => terminar(texto, texto.trim() ? null : mensagemDoErroDoMicrofone('no-speech')))
        .catch((e: unknown) => terminar('', e instanceof Error ? e.message : 'A transcrição falhou.'));
    };
    s.gravador = gravador;
    gravador.start(250);
    s.falando = true;
    s.limite = window.setTimeout(() => (gravador.state === 'recording' ? gravador.stop() : undefined), LIMITE_DA_GRAVACAO_MS);
    animarOnda(fluxo);
  }, [animarOnda, soltarRecursos, terminar]);

  const iniciar = useCallback(async () => {
    if (sessao.current) return;
    const m = modoDoDitado();
    setModo(m);
    if (!m) {
      setErro('Este navegador não tem microfone para o painel. Use o Chrome, o Edge ou o Safari.');
      return;
    }
    setErro(null);
    pararDeFalar(); // o Vega não fala por cima do Gabriel (nem se ouve)
    sessao.current = { texto: '', terminou: false, inicio: performance.now() };
    setEstado('ouvindo');
    vegaRef.current.sinalizar('ouvindo', null);
    tocarSom('ouvir');
    try {
      const Construtor = construtorDoReconhecimento();
      if (m === 'navegador' && Construtor) await iniciarNavegador(Construtor);
      else await iniciarGravacao();
    } catch (e) {
      const nome = e instanceof DOMException ? e.name : '';
      terminar('', mensagemDoErroDoMicrofone(nome || 'falha'));
    }
  }, [iniciarGravacao, iniciarNavegador, terminar]);

  /** Para de ouvir; o texto vai para `aoTerminar` (na gravação, depois da transcrição). */
  const parar = useCallback(() => {
    const s = sessao.current;
    if (!s) return;
    if (s.reconhecimento) {
      try {
        s.reconhecimento.stop();
      } catch {
        terminar(s.texto);
      }
      // se o navegador não mandar o onend, fecha mesmo assim
      window.setTimeout(() => (sessao.current === s ? terminar(s.texto) : undefined), 1500);
    } else if (s.gravador && s.gravador.state === 'recording') {
      s.gravador.stop();
    } else {
      terminar(s.texto);
    }
  }, [terminar]);

  pararRef.current = parar;

  const alternar = useCallback(() => {
    if (estado === 'ouvindo') parar();
    else if (estado === 'parado') void iniciar();
  }, [estado, iniciar, parar]);

  // Sai da tela ouvindo: solta o microfone sem mandar nada.
  useEffect(
    () => () => {
      const s = sessao.current;
      if (!s) return;
      s.terminou = true;
      try {
        s.reconhecimento?.abort();
        if (s.gravador?.state === 'recording') s.gravador.stop();
      } catch {
        // já parado
      }
      soltarRecursos();
      sessao.current = null;
      vegaRef.current.limpar('ouvindo');
    },
    [soltarRecursos],
  );

  return { estado, niveis, erro, modo, disponivel: modo !== null, iniciar, parar, alternar, limparErro: () => setErro(null) };
}
