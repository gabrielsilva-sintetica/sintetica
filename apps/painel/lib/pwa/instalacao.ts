// Instalação do painel como app (PWA): guarda do evento `beforeinstallprompt` e regras puras do caminho de
// instalação (testadas em tests/unit/pwa-instalacao.test.ts). Nada aqui toca `window` na importação.
//
// Por que um módulo e não estado do React: o Chrome dispara `beforeinstallprompt` uma vez por carregamento, quase
// sempre antes de o cartão aparecer. O ouvinte do layout raiz guarda o evento aqui e o cartão lê depois
// (useSyncExternalStore). Nunca chamamos preventDefault(): a oferta nativa do Chrome continua aparecendo.

export interface EventoDeInstalacao extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * installed: já roda como app · windows: computador com Windows, oferece o programa instalável · prompt: dá para abrir a
 * instalação nativa · ios: passo a passo do Safari · manual: menu do navegador.
 */
export type CaminhoDeInstalacao = 'installed' | 'windows' | 'prompt' | 'ios' | 'manual';

export function caminhoDeInstalacao(s: { instalado: boolean; temEvento: boolean; ios: boolean; windows?: boolean }): CaminhoDeInstalacao {
  if (s.instalado) return 'installed';
  if (s.windows) return 'windows';
  if (s.temEvento) return 'prompt';
  if (s.ios) return 'ios';
  return 'manual';
}

/** iPhone e iPad (o iPadOS se apresenta como Mac, mas tem toque). */
export function ehIos(userAgent: string, toques: number): boolean {
  return /iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && toques > 1);
}

/** Computador com Windows (celular e tablet ficam de fora: o Windows Phone não existe mais, mas o teste é explícito). */
export function ehWindows(userAgent: string): boolean {
  return /windows nt/i.test(userAgent) && !/windows phone|android|iphone|ipad/i.test(userAgent);
}

/** Roda dentro do programa nativo do painel (Windows hoje, Android depois): o app injeta `__SINTETICA_APP__` e marca o user agent. */
export function dentroDoApp(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as Window & { __SINTETICA_APP__?: unknown };
  return !!w.__SINTETICA_APP__ || /SinteticaApp\//.test(navigator.userAgent);
}

/** Celular ou tablet: ponteiro de toque e tela até 1366 px de largura (iPad Pro deitado). */
export function ehCelularOuTablet(s: { userAgent: string; toques: number; ponteiroGrosso: boolean; largura: number }): boolean {
  const movel = /android|iphone|ipad|ipod|mobile|tablet/i.test(s.userAgent) || ehIos(s.userAgent, s.toques);
  return (movel || s.ponteiroGrosso) && s.largura <= 1366;
}

// ---------------------------------------------------------------- guarda do evento (fora do React)
let evento: EventoDeInstalacao | null = null;
let instaladoNestaSessao = false;
const ouvintes = new Set<() => void>();

function avisar() {
  ouvintes.forEach((f) => f());
}

export function guardarEvento(e: EventoDeInstalacao | null) {
  evento = e;
  avisar();
}

export function marcarInstalado() {
  instaladoNestaSessao = true;
  evento = null;
  avisar();
}

export function assinar(f: () => void): () => void {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

export function eventoGuardado(): EventoDeInstalacao | null {
  return evento;
}

export function rodandoComoApp(): boolean {
  if (instaladoNestaSessao) return true;
  if (typeof window === 'undefined') return false;
  if (dentroDoApp()) return true;
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  return standalone || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
