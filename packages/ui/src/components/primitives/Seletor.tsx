'use client';

// Seletor da identidade visual: substitui o <select> nativo (cuja lista aberta é do sistema, branca com faixa azul).
// Gatilho de vidro com filete roxo; a lista abre num portal (escapa de caixas com overflow), acima de diálogos e
// gavetas, com entrada animada e as opções em cascata. Teclado: setas, Home/End, Enter/Espaço, Esc e letra inicial.
// O botão leva `value` como o select levava, para quem lê o valor pelo rótulo continuar funcionando.
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../../lib/cn';

export interface OpcaoDoSeletor {
  valor: string;
  rotulo: React.ReactNode;
  /** Texto para a busca pela letra inicial quando o rótulo não é texto. */
  texto?: string;
  /** Linha pequena abaixo do rótulo (ex.: "cliente"). */
  detalhe?: string;
  desabilitada?: boolean;
}

export interface SeletorProps {
  valor: string;
  opcoes: OpcaoDoSeletor[];
  aoMudar: (valor: string) => void;
  /** Nome acessível (aria-label) quando não há <label> em volta. */
  rotulo?: string;
  /** Mostrado quando o valor não está entre as opções. */
  placeholder?: string;
  /** `campo` (formulário, texto normal) ou `filtro` (barra de filtros, mono pequeno). */
  variante?: 'campo' | 'filtro';
  /** Já nasce aberto e focado (ex.: escolher o projeto de uma conversa nova). */
  abertoAoMontar?: boolean;
  /** Fechou sem escolher (Esc ou clique fora). */
  aoFechar?: () => void;
  disabled?: boolean;
  className?: string;
  id?: string;
  'data-testid'?: string;
}

interface Posicao {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

function textoDa(o: OpcaoDoSeletor): string {
  return (o.texto ?? (typeof o.rotulo === 'string' ? o.rotulo : '')).toLowerCase();
}

export const Seletor: React.FC<SeletorProps> = ({
  valor,
  opcoes,
  aoMudar,
  rotulo,
  placeholder = 'Escolha…',
  variante = 'campo',
  abertoAoMontar = false,
  aoFechar,
  disabled,
  className,
  id,
  'data-testid': testId,
}) => {
  const base = useId();
  const gatilho = useRef<HTMLButtonElement | null>(null);
  const lista = useRef<HTMLDivElement | null>(null);
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const [pos, setPos] = useState<Posicao | null>(null);
  const atual = opcoes.find((o) => o.valor === valor);

  const posicionar = useCallback(() => {
    const el = gatilho.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const margem = 8;
    const abaixo = window.innerHeight - r.bottom - margem;
    const acima = r.top - margem;
    const largura = Math.max(r.width, 200);
    const left = Math.min(r.left, window.innerWidth - largura - margem);
    if (abaixo >= 220 || abaixo >= acima) {
      setPos({ left: Math.max(margem, left), width: largura, top: r.bottom + 6, maxHeight: Math.min(340, abaixo - 6) });
    } else {
      setPos({ left: Math.max(margem, left), width: largura, bottom: window.innerHeight - r.top + 6, maxHeight: Math.min(340, acima - 6) });
    }
  }, []);

  const abrir = useCallback(() => {
    if (disabled) return;
    posicionar();
    const i = opcoes.findIndex((o) => o.valor === valor && !o.desabilitada);
    setAtivo(i >= 0 ? i : opcoes.findIndex((o) => !o.desabilitada));
    setAberto(true);
  }, [disabled, opcoes, posicionar, valor]);

  const fechar = useCallback(
    (escolheu: boolean) => {
      setAberto(false);
      if (!escolheu) aoFechar?.();
    },
    [aoFechar],
  );

  const escolher = useCallback(
    (i: number) => {
      const o = opcoes[i];
      if (!o || o.desabilitada) return;
      setAberto(false);
      gatilho.current?.focus();
      if (o.valor !== valor) aoMudar(o.valor);
    },
    [aoMudar, opcoes, valor],
  );

  useEffect(() => {
    if (!abertoAoMontar) return;
    gatilho.current?.focus();
    abrir();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Aberto: acompanha rolagem e redimensionamento; clique fora fecha.
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      const alvo = e.target as Node;
      if (gatilho.current?.contains(alvo) || lista.current?.contains(alvo)) return;
      fechar(false);
    };
    const rolou = (e: Event) => {
      if (lista.current && e.target instanceof Node && lista.current.contains(e.target)) return;
      posicionar();
    };
    document.addEventListener('pointerdown', fora, true);
    window.addEventListener('scroll', rolou, true);
    window.addEventListener('resize', posicionar);
    return () => {
      document.removeEventListener('pointerdown', fora, true);
      window.removeEventListener('scroll', rolou, true);
      window.removeEventListener('resize', posicionar);
    };
  }, [aberto, fechar, posicionar]);

  // A opção ativa fica sempre à vista na lista.
  useLayoutEffect(() => {
    if (!aberto || ativo < 0) return;
    lista.current?.querySelector<HTMLElement>(`[data-indice="${ativo}"]`)?.scrollIntoView?.({ block: 'nearest' });
  }, [aberto, ativo]);

  function mover(passo: number) {
    if (opcoes.length === 0) return;
    let i = ativo;
    for (let n = 0; n < opcoes.length; n++) {
      i = (i + passo + opcoes.length) % opcoes.length;
      if (!opcoes[i].desabilitada) break;
    }
    setAtivo(i);
  }

  function aoTeclar(e: React.KeyboardEvent<HTMLButtonElement>) {
    if (!aberto) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        abrir();
      }
      return;
    }
    if (e.key === 'ArrowDown') mover(1);
    else if (e.key === 'ArrowUp') mover(-1);
    else if (e.key === 'Home') setAtivo(opcoes.findIndex((o) => !o.desabilitada));
    else if (e.key === 'End') {
      const ultimo = [...opcoes].reverse().findIndex((o) => !o.desabilitada);
      setAtivo(ultimo >= 0 ? opcoes.length - 1 - ultimo : -1);
    } else if (e.key === 'Enter' || e.key === ' ') escolher(ativo);
    else if (e.key === 'Escape') {
      // Fecha só a lista, não o diálogo em volta.
      e.stopPropagation();
      fechar(false);
    }
    else if (e.key === 'Tab') {
      fechar(false);
      return;
    } else if (e.key.length === 1 && /\S/.test(e.key)) {
      const letra = e.key.toLowerCase();
      const depois = opcoes.findIndex((o, i) => i > ativo && !o.desabilitada && textoDa(o).startsWith(letra));
      const i = depois >= 0 ? depois : opcoes.findIndex((o) => !o.desabilitada && textoDa(o).startsWith(letra));
      if (i >= 0) setAtivo(i);
    } else return;
    e.preventDefault();
  }

  const idDaLista = `${base}-lista`;

  return (
    <>
      <button
        ref={gatilho}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={aberto}
        aria-controls={aberto ? idDaLista : undefined}
        aria-activedescendant={aberto && ativo >= 0 ? `${base}-op-${ativo}` : undefined}
        aria-label={rotulo}
        value={valor}
        disabled={disabled}
        data-testid={testId}
        className={cn('s-sel', `s-sel--${variante}`, aberto && 's-sel--aberto', className)}
        onClick={() => (aberto ? fechar(false) : abrir())}
        onKeyDown={aoTeclar}
      >
        <span className={cn('s-sel__valor', !atual && 's-sel__valor--vazio')}>{atual ? atual.rotulo : placeholder}</span>
        <ChevronDown size={14} className="s-sel__seta" aria-hidden="true" />
      </button>
      {aberto && pos && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={lista}
              id={idDaLista}
              role="listbox"
              aria-label={rotulo}
              className={cn('s-sel__lista', pos.bottom !== undefined && 's-sel__lista--acima', `s-sel__lista--${variante}`)}
              style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom, maxHeight: pos.maxHeight }}
            >
              {opcoes.map((o, i) => (
                <div
                  key={o.valor}
                  id={`${base}-op-${i}`}
                  role="option"
                  data-indice={i}
                  aria-selected={o.valor === valor}
                  aria-disabled={o.desabilitada || undefined}
                  className={cn(
                    's-sel__opcao',
                    i === ativo && 's-sel__opcao--ativa',
                    o.valor === valor && 's-sel__opcao--escolhida',
                    o.desabilitada && 's-sel__opcao--off',
                  )}
                  style={{ animationDelay: `${Math.min(i, 10) * 22}ms` }}
                  onPointerEnter={() => !o.desabilitada && setAtivo(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => escolher(i)}
                >
                  <span className="s-sel__opcaoTexto">
                    <span>{o.rotulo}</span>
                    {o.detalhe ? <span className="s-sel__detalhe">{o.detalhe}</span> : null}
                  </span>
                  {o.valor === valor ? <Check size={13} className="s-sel__check" aria-hidden="true" /> : null}
                </div>
              ))}
            </div>,
            document.body,
          )
        : null}
    </>
  );
};
