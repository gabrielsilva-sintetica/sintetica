'use client';

// Peças da voz do Vega, usadas no compositor do Chat e no Vega flutuante (ver lib/voz.ts e lib/use-ditado.ts):
// BotaoDoMicrofone (toque liga e desliga; segurar fala enquanto segura), OndaDeVoz, FaixaDoDitado,
// BotaoOuvir (lê uma resposta), BotaoLerTudo (lê toda resposta que chegar) e os hooks das preferências.

import React, { useEffect, useRef, useState } from 'react';
import { AudioLines, LoaderCircle, Mic, Square, Volume2 } from 'lucide-react';
import type { EstadoDoDitado } from '../../lib/use-ditado';
import {
  EVENTO_VOZ_MUDOU,
  aoMudarFala,
  definirLerTudo,
  falaDisponivel,
  falar,
  idFalando,
  lerPreferenciasDeVoz,
  pararDeFalar,
  type PreferenciasDeVoz,
} from '../../lib/voz';
import { tocarSom } from '../../lib/sons';
import v from './voz.module.css';

/** Segurar mais que isso = falar enquanto segura (solta e para). */
const SEGURAR_MS = 450;

export function usePreferenciasDeVoz(): PreferenciasDeVoz {
  const [p, setP] = useState<PreferenciasDeVoz>({ lerTudo: false, enviarAoParar: true, voz: '', velocidade: 1 });
  useEffect(() => {
    const ler = () => setP(lerPreferenciasDeVoz());
    ler();
    window.addEventListener(EVENTO_VOZ_MUDOU, ler);
    return () => window.removeEventListener(EVENTO_VOZ_MUDOU, ler);
  }, []);
  return p;
}

/** Id da mensagem que o Vega está lendo agora (null = calado). */
export function useFalando(): string | null {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    setId(idFalando());
    return aoMudarFala(setId);
  }, []);
  return id;
}

interface DitadoDoBotao {
  estado: EstadoDoDitado;
  disponivel: boolean;
  iniciar: () => Promise<void>;
  parar: () => void;
}

export function BotaoDoMicrofone({ ditado, compacto = false, disabled = false }: { ditado: DitadoDoBotao; compacto?: boolean; disabled?: boolean }) {
  const toque = useRef<{ em: number; ligou: boolean } | null>(null);
  if (!ditado.disponivel) return null;
  const { estado } = ditado;

  const soltar = () => {
    const t = toque.current;
    toque.current = null;
    if (!t) return;
    if (t.ligou) {
      if (Date.now() - t.em >= SEGURAR_MS) ditado.parar(); // segurou para falar: soltou, acabou
    } else if (estado === 'ouvindo') {
      ditado.parar(); // segundo toque: para
    }
  };

  const rotulo =
    estado === 'ouvindo' ? 'Parar de ouvir e usar o que eu disse' : estado === 'transcrevendo' ? 'Transcrevendo o que você disse' : 'Falar com o Vega (toque, ou segure enquanto fala)';

  return (
    <button
      type="button"
      className={`${v.microfone} ${compacto ? v.microfoneCompacto : ''}`}
      data-estado={estado}
      data-testid="botao-microfone"
      data-sem-som
      disabled={disabled || estado === 'transcrevendo'}
      aria-pressed={estado === 'ouvindo'}
      aria-label={rotulo}
      title={rotulo}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault(); // não tira o foco do campo
        toque.current = { em: Date.now(), ligou: estado === 'parado' };
        if (estado === 'parado') void ditado.iniciar();
      }}
      onPointerUp={soltar}
      onPointerCancel={soltar}
      onClick={(e) => {
        // teclado (Enter/Espaço) chega só como clique
        if (e.detail !== 0) return;
        if (estado === 'ouvindo') ditado.parar();
        else if (estado === 'parado') void ditado.iniciar();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {estado === 'ouvindo' ? (
        <Square size={compacto ? 12 : 13} fill="currentColor" />
      ) : estado === 'transcrevendo' ? (
        <LoaderCircle size={compacto ? 15 : 17} />
      ) : (
        <Mic size={compacto ? 16 : 18} />
      )}
    </button>
  );
}

export function OndaDeVoz({ niveis }: { niveis: number[] }) {
  return (
    <span className={v.onda} aria-hidden="true" data-testid="onda-de-voz">
      {niveis.map((n, i) => (
        <span key={i} className={v.barra} style={{ transform: `scaleY(${Math.max(0.1, n)})` }} />
      ))}
    </span>
  );
}

/** Faixa que aparece enquanto o microfone está aberto: onda e o que fazer para terminar. */
export function FaixaDoDitado({ estado, niveis, enviarAoParar }: { estado: EstadoDoDitado; niveis: number[]; enviarAoParar: boolean }) {
  if (estado === 'parado') return null;
  if (estado === 'transcrevendo') {
    return (
      <div className={`${v.faixa} ${v.faixaTranscrevendo}`} role="status">
        <span>Transcrevendo o que você disse…</span>
      </div>
    );
  }
  return (
    <div className={v.faixa} role="status">
      <OndaDeVoz niveis={niveis} />
      <span>Ouvindo · toque no quadrado {enviarAoParar ? 'para enviar' : 'para parar'}</span>
    </div>
  );
}

export function ErroDoDitado({ erro }: { erro: string | null }) {
  if (!erro) return null;
  return (
    <p className={v.erro} role="alert">
      {erro}
    </p>
  );
}

/** Ouvir uma resposta do Vega; durante a leitura vira "Parar". */
export function BotaoOuvir({ id, texto, falandoId }: { id: string; texto: string; falandoId: string | null }) {
  const [pode, setPode] = useState(false);
  useEffect(() => setPode(falaDisponivel()), []);
  if (!pode || !texto.trim()) return null;
  const falando = falandoId === id;
  return (
    <button
      type="button"
      className={v.ouvir}
      data-falando={falando}
      data-testid="botao-ouvir"
      onClick={() => (falando ? pararDeFalar() : falar(id, texto))}
      aria-label={falando ? 'Parar a leitura' : 'Ouvir esta resposta'}
    >
      {falando ? <Square size={10} fill="currentColor" /> : <Volume2 size={12} />}
      {falando ? 'Parar' : 'Ouvir'}
    </button>
  );
}

/** Liga e desliga a leitura em voz alta de toda resposta que chegar. `compacto` = só o ícone (Vega flutuante). */
export function BotaoLerTudo({ ligado, compacto = false, className }: { ligado: boolean; compacto?: boolean; className?: string }) {
  const [pode, setPode] = useState(false);
  useEffect(() => setPode(falaDisponivel()), []);
  if (!pode) return null;
  const rotulo = ligado ? 'Parar de ler as respostas em voz alta' : 'Ler as respostas do Vega em voz alta';
  return (
    <button
      type="button"
      className={className ?? v.lerTudo}
      data-testid="botao-ler-tudo"
      data-sem-som
      aria-pressed={ligado}
      aria-label={rotulo}
      title={rotulo}
      onClick={() => {
        definirLerTudo(!ligado);
        tocarSom(ligado ? 'fechar' : 'selecao');
      }}
    >
      <AudioLines size={compacto ? 16 : 13} />
      {compacto ? null : <span>{ligado ? 'Voz ligada' : 'Voz'}</span>}
    </button>
  );
}
