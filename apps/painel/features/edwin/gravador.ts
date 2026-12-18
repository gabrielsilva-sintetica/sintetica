'use client';

// Gravador longo do Edwin: até 1 h sem travar, no celular e no computador. O MediaRecorder entrega uma parte a cada
// 20 s; cada parte sobe direto no Storage (URL assinada pela API) numa fila com nova tentativa, e a memória do navegador
// só guarda o que ainda não subiu. A tela fica acesa (Wake Lock) enquanto grava. As partes juntas na ordem formam o
// áudio inteiro (o Diretor junta com `cat` antes de transcrever: só a primeira traz o cabeçalho).

import { useCallback, useEffect, useRef, useState } from 'react';
import { assinarParte, confirmarParte } from './api';

export const PARTE_MS = 20_000;
export const LIMITE_MS = 60 * 60 * 1000;
const TENTATIVAS = 6;

/** Primeira mídia que o navegador grava (webm/opus no Chrome e no Android; mp4 no Safari e no iPhone). */
export function mimeDoGravador(suporta: (m: string) => boolean): string {
  const opcoes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/ogg;codecs=opus'];
  return opcoes.find((m) => suporta(m)) ?? '';
}

export type EstadoDoGravador = 'parado' | 'pedindo' | 'gravando' | 'pausado' | 'fechando' | 'pronto' | 'erro';

interface Parte {
  n: number;
  blob: Blob;
  ms: number;
}

/** Sobe uma parte com nova tentativa (espera dobrando até ~30 s). */
async function subirParte(pedido: string, p: Parte, mime: string): Promise<void> {
  let espera = 1000;
  for (let t = 1; ; t++) {
    try {
      const { upload_url, url } = await assinarParte(pedido, p.n, mime);
      const r = await fetch(upload_url, { method: 'PUT', headers: { 'Content-Type': mime || 'audio/webm' }, body: p.blob });
      if (!r.ok) throw new Error(`Storage respondeu ${r.status}`);
      await confirmarParte(pedido, { n: p.n, url, bytes: p.blob.size, ms: p.ms, mime });
      return;
    } catch (err) {
      if (t >= TENTATIVAS) throw err;
      await new Promise((ok) => setTimeout(ok, espera));
      espera = Math.min(espera * 2, 30_000);
    }
  }
}

export function useGravadorLongo() {
  const [estado, setEstado] = useState<EstadoDoGravador>('parado');
  const [ms, setMs] = useState(0);
  const [nivel, setNivel] = useState(0);
  const [subidas, setSubidas] = useState(0);
  const [pendentes, setPendentes] = useState(0);
  const [erro, setErro] = useState<string | null>(null);

  const gravador = useRef<MediaRecorder | null>(null);
  const fluxo = useRef<MediaStream | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const trava = useRef<{ release(): Promise<void> } | null>(null);
  const fila = useRef<Promise<void>>(Promise.resolve());
  const pedido = useRef<string | null>(null);
  const descartando = useRef(false);
  const contador = useRef(0);
  const inicio = useRef(0);
  const acumulado = useRef(0);
  const ultimaParte = useRef(0);
  const relogio = useRef<number | null>(null);
  const mime = useRef('');

  const limparRecursos = useCallback(() => {
    if (relogio.current) window.clearInterval(relogio.current);
    relogio.current = null;
    fluxo.current?.getTracks().forEach((t) => t.stop());
    fluxo.current = null;
    audio.current?.close().catch(() => undefined);
    audio.current = null;
    trava.current?.release().catch(() => undefined);
    trava.current = null;
    setNivel(0);
  }, []);

  useEffect(() => () => {
    try {
      gravador.current?.state !== 'inactive' && gravador.current?.stop();
    } catch {
      /* já parou */
    }
    limparRecursos();
  }, [limparRecursos]);

  const tempoAgora = useCallback(
    () => acumulado.current + (gravador.current?.state === 'recording' ? Date.now() - inicio.current : 0),
    [],
  );

  const enfileirar = useCallback((p: Parte) => {
    const id = pedido.current;
    if (!id) return;
    setPendentes((n) => n + 1);
    fila.current = fila.current
      .then(() => subirParte(id, p, mime.current))
      .then(() => setSubidas((n) => n + 1))
      .catch((e: unknown) => setErro(`Uma parte não subiu: ${e instanceof Error ? e.message : String(e)}`))
      .finally(() => setPendentes((n) => n - 1));
  }, []);

  /** Abre o microfone e só então pede o pedido (`obterPedido` cria na API): microfone negado não deixa pedido vazio. */
  const comecar = useCallback(
    async (obterPedido: () => Promise<string>) => {
      setErro(null);
      setEstado('pedindo');
      descartando.current = false;
      contador.current = 0;
      acumulado.current = 0;
      ultimaParte.current = 0;
      setMs(0);
      setSubidas(0);
      try {
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        fluxo.current = s;
        pedido.current = await obterPedido();
        mime.current = mimeDoGravador((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m));
        const r = new MediaRecorder(s, mime.current ? { mimeType: mime.current, audioBitsPerSecond: 48_000 } : undefined);
        mime.current = r.mimeType || mime.current;
        r.ondataavailable = (e) => {
          if (descartando.current || !e.data || e.data.size === 0) return;
          const agora = tempoAgora();
          enfileirar({ n: contador.current++, blob: e.data, ms: Math.max(0, agora - ultimaParte.current) });
          ultimaParte.current = agora;
        };
        r.onstop = () => {
          if (descartando.current) return;
          limparRecursos();
          setEstado('fechando');
          void fila.current.then(() => setEstado('pronto'));
        };
        gravador.current = r;
        r.start(PARTE_MS);
        inicio.current = Date.now();
        setEstado('gravando');

        // nível do microfone para a onda
        try {
          const ctx = new AudioContext();
          const fonte = ctx.createMediaStreamSource(s);
          const an = ctx.createAnalyser();
          an.fftSize = 512;
          fonte.connect(an);
          audio.current = ctx;
          const dados = new Uint8Array(an.fftSize);
          relogio.current = window.setInterval(() => {
            an.getByteTimeDomainData(dados);
            let soma = 0;
            for (const v of dados) soma += (v - 128) * (v - 128);
            setNivel(Math.min(1, Math.sqrt(soma / dados.length) / 40));
            const t = tempoAgora();
            setMs(t);
            if (t >= LIMITE_MS && r.state === 'recording') r.stop();
          }, 120);
        } catch {
          relogio.current = window.setInterval(() => setMs(tempoAgora()), 500);
        }
        // tela acesa enquanto grava (o celular não dorme no meio da reunião)
        try {
          const wl = (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock;
          trava.current = (await wl?.request('screen')) ?? null;
        } catch {
          /* sem Wake Lock neste navegador */
        }
      } catch (e) {
        limparRecursos();
        setEstado('erro');
        setErro(e instanceof Error && e.name === 'NotAllowedError' ? 'O microfone foi bloqueado: libere nas permissões do navegador.' : String(e));
      }
    },
    [enfileirar, limparRecursos, tempoAgora],
  );

  const pausar = useCallback(() => {
    const r = gravador.current;
    if (r?.state !== 'recording') return;
    acumulado.current += Date.now() - inicio.current;
    r.pause();
    setEstado('pausado');
  }, []);

  const retomar = useCallback(() => {
    const r = gravador.current;
    if (r?.state !== 'paused') return;
    inicio.current = Date.now();
    r.resume();
    setEstado('gravando');
  }, []);

  /** Para e espera todas as partes subirem. */
  const parar = useCallback(async () => {
    const r = gravador.current;
    if (r && r.state !== 'inactive') {
      acumulado.current = tempoAgora();
      setMs(acumulado.current);
      r.stop();
    }
    await new Promise((ok) => setTimeout(ok, 50));
    await fila.current;
  }, [tempoAgora]);

  /** Joga a gravação fora: para o microfone sem subir a parte que faltava e espera o que já estava subindo terminar. */
  const descartar = useCallback(async () => {
    descartando.current = true;
    const r = gravador.current;
    try {
      if (r && r.state !== 'inactive') r.stop();
    } catch {
      /* já parou */
    }
    limparRecursos();
    await fila.current;
    pedido.current = null;
    acumulado.current = 0;
    setMs(0);
    setSubidas(0);
    setErro(null);
    setEstado('parado');
  }, [limparRecursos]);

  return { estado, ms, nivel, subidas, pendentes, erro, comecar, pausar, retomar, parar, descartar, mime: mime.current };
}
