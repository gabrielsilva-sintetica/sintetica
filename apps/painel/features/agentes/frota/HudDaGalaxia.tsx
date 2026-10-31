'use client';

// Os controles da galáxia (Gabriel, 2026-10-30: "TODOS os botões da tela retráteis"): cada grupo tem uma cabeça que
// recolhe e abre, e o estado de cada um fica lembrado no navegador (localStorage, sempre com try/catch: sem ele, a
// tela abre no padrão). No celular, sem nada lembrado, tudo começa recolhido para o céu aparecer.
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { tocarSom } from '../../../lib/sons';
import { buscarNaGalaxia, type Achado } from './busca-galaxia';
import estilos from './galaxia.module.css';

const PREFIXO = 'sintetica.galaxia.hud.';

function lembrado(chave: string): boolean | null {
  try {
    const v = window.localStorage.getItem(PREFIXO + chave);
    return v === 'aberto' ? true : v === 'fechado' ? false : null;
  } catch {
    return null;
  }
}
function lembrar(chave: string, aberto: boolean) {
  try {
    window.localStorage.setItem(PREFIXO + chave, aberto ? 'aberto' : 'fechado');
  } catch {
    /* sem armazenamento: o grupo só não fica lembrado */
  }
}

/** Aberto ou recolhido de um grupo, lembrado. Na primeira renderização usa o padrão (o servidor e o navegador batem). */
export function useRecolhivel(chave: string, padraoAberto: boolean): [boolean, () => void] {
  const [aberto, setAberto] = useState(padraoAberto);
  useEffect(() => {
    const guardado = lembrado(chave);
    if (guardado !== null) setAberto(guardado);
    else if (padraoAberto && window.matchMedia?.('(max-width: 640px)').matches) setAberto(false);
  }, [chave, padraoAberto]);
  const alternar = useCallback(() => {
    setAberto((a) => {
      lembrar(chave, !a);
      return !a;
    });
    tocarSom('selecao');
  }, [chave]);
  return [aberto, alternar];
}

/** Um grupo de controles com cabeça que recolhe. */
export function GrupoRetratil({
  chave,
  titulo,
  icone,
  padraoAberto = true,
  className,
  children,
  resumo,
}: {
  chave: string;
  titulo: string;
  icone?: React.ReactNode;
  padraoAberto?: boolean;
  className?: string;
  children: React.ReactNode;
  /** texto curto ao lado do título quando recolhido (ex.: o zoom) */
  resumo?: string;
}) {
  const [aberto, alternar] = useRecolhivel(chave, padraoAberto);
  return (
    <section className={`${estilos.hudGrupo} ${className ?? ''}`} data-aberto={aberto} onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className={estilos.hudCabeca} onClick={alternar} aria-expanded={aberto} title={aberto ? `Recolher ${titulo}` : `Abrir ${titulo}`}>
        {icone}
        <span>{titulo}</span>
        {!aberto && resumo ? <em>{resumo}</em> : null}
        <ChevronDown size={13} aria-hidden="true" className={estilos.hudSeta} />
      </button>
      {aberto ? <div className={estilos.hudCorpo}>{children}</div> : null}
    </section>
  );
}

/** Caixa de busca com a lista de achados; Enter vai ao primeiro. */
export function BuscaDaGalaxia({ corpos, aoIr }: { corpos: Achado[]; aoIr: (a: Achado) => void }) {
  const [texto, setTexto] = useState('');
  const achados = buscarNaGalaxia(corpos, texto);
  const ir = (a: Achado) => {
    aoIr(a);
    setTexto('');
  };
  return (
    <div className={estilos.busca}>
      <label className={estilos.buscaCampo}>
        <Search size={13} aria-hidden="true" />
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar planeta, estação ou agente…"
          aria-label="Buscar na galáxia"
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter' && achados[0]) ir(achados[0]);
            if (e.key === 'Escape') setTexto('');
          }}
        />
      </label>
      {achados.length ? (
        <ul className={estilos.achados}>
          {achados.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => ir(a)}>
                <b>{a.titulo}</b>
                <span>{a.sub}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : texto.trim().length >= 2 ? (
        <p className={estilos.buscaVazia}>Nada com “{texto.trim()}”.</p>
      ) : null}
    </div>
  );
}

export interface PontoDoMini {
  x: number;
  y: number;
  r: number;
  cor: string;
}
export interface MinimapaAcoes {
  /** a câmera mudou: move o retângulo do que a tela mostra */
  atualizar: (cam: { x: number; y: number; zoom: number }, vista: { w: number; h: number }) => void;
}

/** O mapinha da galáxia inteira, com o retângulo do que está na tela; clique leva a câmera até o ponto. */
export const MinimapaDaGalaxia = forwardRef<MinimapaAcoes, { pontos: PontoDoMini[]; caixa: { x0: number; y0: number; x1: number; y1: number }; aoIr: (x: number, y: number) => void; lerVista: () => { cam: { x: number; y: number; zoom: number }; vista: { w: number; h: number } } }>(
  function MinimapaDaGalaxia({ pontos, caixa, aoIr, lerVista }, ref) {
    const retangulo = useRef<SVGRectElement>(null);
    const svg = useRef<SVGSVGElement>(null);
    const margem = 60;
    const vb = { x: caixa.x0 - margem, y: caixa.y0 - margem, w: caixa.x1 - caixa.x0 + margem * 2, h: caixa.y1 - caixa.y0 + margem * 2 };
    const mover = useCallback((cam: { x: number; y: number; zoom: number }, vista: { w: number; h: number }) => {
      const r = retangulo.current;
      if (!r) return;
      const w = vista.w / cam.zoom;
      const h = vista.h / cam.zoom;
      r.setAttribute('x', String(cam.x - w / 2));
      r.setAttribute('y', String(cam.y - h / 2));
      r.setAttribute('width', String(w));
      r.setAttribute('height', String(h));
    }, []);
    // ao abrir o grupo, o retângulo já nasce no lugar
    useEffect(() => {
      const v = lerVista();
      mover(v.cam, v.vista);
    }, [lerVista, mover]);
    useImperativeHandle(
      ref,
      () => ({
        atualizar: mover,
      }),
      [mover],
    );
    return (
      <svg
        ref={svg}
        className={estilos.mini}
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Minimapa da galáxia: clique para ir a um ponto"
        onPointerDown={(e) => {
          e.stopPropagation();
          const el = svg.current;
          if (!el) return;
          const m = el.getScreenCTM();
          if (!m) return;
          const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
          aoIr(p.x, p.y);
        }}
      >
        {pontos.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={p.cor} />
        ))}
        <rect ref={retangulo} className={estilos.miniVista} vectorEffect="non-scaling-stroke" />
      </svg>
    );
  },
);
