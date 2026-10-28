'use client';

// Orçamento de movimento: reduzido com prefers-reduced-motion ou economia de dados; loops pausam fora da tela
// e com a aba oculta.

import { useEffect, useState, type RefObject } from 'react';

type NavegadorComConexao = Navigator & { connection?: { saveData?: boolean } };

/** A consulta de movimento reduzido, ou null onde não há matchMedia (servidor, jsdom, navegador antigo). */
function consultaDeMovimento(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
  return window.matchMedia('(prefers-reduced-motion: reduce)');
}

export function movimentoReduzidoAgora(): boolean {
  if (typeof window === 'undefined') return false;
  const economia = Boolean((navigator as NavegadorComConexao).connection?.saveData);
  return economia || Boolean(consultaDeMovimento()?.matches);
}

export function isMotionOff(): boolean {
  return movimentoReduzidoAgora();
}

/** Notifica quando a preferência de movimento reduzido muda */
export function onMotionChange(listener: () => void): () => void {
  const mq = consultaDeMovimento();
  if (!mq) return () => {};
  mq.addEventListener('change', listener);
  return () => {
    mq.removeEventListener('change', listener);
  };
}

/** Observa visibilidade do elemento e aba para pausar rAF fora de vista */
export function observeActivity(
  element: Element,
  onChange: (active: boolean) => void,
  rootMargin = '120px 0px'
): () => void {
  if (typeof window === 'undefined') return () => {};
  // Sem IntersectionObserver, o elemento conta como visível (só a aba oculta pausa).
  let inView = !('IntersectionObserver' in window);
  let tabVisible = !document.hidden;
  const emit = () => onChange(inView && tabVisible);
  const io = !('IntersectionObserver' in window) ? null : new IntersectionObserver(
    ([entry]) => {
      inView = entry ? entry.isIntersecting : false;
      emit();
    },
    { rootMargin }
  );
  const onVisibility = () => {
    tabVisible = !document.hidden;
    emit();
  };
  io?.observe(element);
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    io?.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}

export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => {
    const consulta = consultaDeMovimento();
    const atualizar = () => setReduzido(movimentoReduzidoAgora());
    atualizar();
    consulta?.addEventListener('change', atualizar);
    return () => consulta?.removeEventListener('change', atualizar);
  }, []);
  return reduzido;
}

export function useLoopPausado(ref: RefObject<Element | null>): boolean {
  const [foraDaTela, setForaDaTela] = useState(false);
  const [oculta, setOculta] = useState(false);
  useEffect(() => {
    const atualizarAba = () => setOculta(document.visibilityState === 'hidden');
    atualizarAba();
    document.addEventListener('visibilitychange', atualizarAba);
    let observador: IntersectionObserver | null = null;
    if (ref.current && 'IntersectionObserver' in window) {
      observador = new IntersectionObserver((entradas) => setForaDaTela(!entradas[0]?.isIntersecting));
      observador.observe(ref.current);
    }
    return () => {
      document.removeEventListener('visibilitychange', atualizarAba);
      observador?.disconnect();
    };
  }, [ref]);
  return foraDaTela || oculta;
}
