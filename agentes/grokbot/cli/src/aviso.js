// Aviso do método do Gabriel (texto canônico: docs/integracoes/aviso-do-metodo.txt; fonte: processo/08).
// A cópia ao lado (aviso-do-metodo.txt) é conferida por teste contra o canônico.
import fs from 'node:fs';

export const AVISO_DO_METODO = fs
  .readFileSync(new URL('./aviso-do-metodo.txt', import.meta.url), 'utf8')
  .trim();

// Acompanha cada comando entregue ao bot, sem mudar os campos que já existiam.
export function comAviso(comandos) {
  if (!Array.isArray(comandos)) return comandos;
  return comandos.map((c) => (c && typeof c === 'object' ? { ...c, aviso_do_metodo: AVISO_DO_METODO } : c));
}
