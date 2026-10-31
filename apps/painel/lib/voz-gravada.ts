// Vozes de bordo gravadas (pedido do Gabriel, 2026-10-31): frases curtas geradas no Gemini TTS por
// scripts/pecas/vozes_de_bordo.py, no bucket público `vozes` (lista em lib/vozes-geradas.json). Folha do módulo:
// não importa lib/sons.ts (que a usa para os anúncios da esteira), por isso o volume vem de quem chama.
import vozes from './vozes-geradas.json';

const URLS = new Map((vozes as { id: string; url: string }[]).map((v) => [v.id, v.url]));
let falando: HTMLAudioElement | null = null;

export function temVoz(id: string): boolean {
  return URLS.has(id);
}

/**
 * Toca a frase `id` (uma por vez; a nova corta a anterior). `aoTerminar` roda ao fim ou se a voz não puder tocar.
 * Devolve false se não existe voz com esse id (quem chama pode cair na voz do navegador).
 */
export function tocarVoz(id: string, volume: number, aoComecar?: () => void, aoTerminar?: () => void): boolean {
  const url = URLS.get(id);
  if (!url || typeof Audio === 'undefined') return false;
  falando?.pause();
  const a = new Audio(url);
  a.volume = Math.max(0, Math.min(1, volume));
  falando = a;
  const fim = () => {
    if (falando === a) falando = null;
    aoTerminar?.();
  };
  a.addEventListener('ended', fim, { once: true });
  a.addEventListener('error', fim, { once: true });
  void a.play().then(
    () => aoComecar?.(),
    () => fim(),
  );
  return true;
}
