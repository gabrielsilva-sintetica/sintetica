// Utilitários de Movimento e Acessibilidade (prefers-reduced-motion)
// Fonte: Contrato 09 e C:\dev\sintetica_site\lib\motion.ts

export const MOTION_EVENT = 'sintetica:motion';

export function systemPrefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isSaveDataActive(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function isMotionOff(): boolean {
  if (typeof document === 'undefined') return true;
  return systemPrefersReducedMotion() || isSaveDataActive();
}

/** Notifica quando a preferência do sistema muda */
export function onMotionChange(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  window.addEventListener(MOTION_EVENT, listener);
  mq.addEventListener('change', listener);
  return () => {
    window.removeEventListener(MOTION_EVENT, listener);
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
  let inView = false;
  let tabVisible = !document.hidden;
  const emit = () => onChange(inView && tabVisible);
  const io = new IntersectionObserver(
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
  io.observe(element);
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
