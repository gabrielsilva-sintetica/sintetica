// O aviso do método do Gabriel (processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md) no início de todo prompt que o executor envia.
// Texto canônico: docs/integracoes/aviso-do-metodo.txt (fonte única; este arquivo só o lê).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ARQUIVO = fileURLToPath(new URL('../../../docs/integracoes/aviso-do-metodo.txt', import.meta.url));
let guardado = null;

export function textoDoAviso(arquivo = ARQUIVO) {
  if (arquivo === ARQUIVO && guardado !== null) return guardado;
  let t = '';
  try { t = fs.readFileSync(arquivo, 'utf8').trim(); } catch { /* sem o arquivo o prompt segue como estava */ }
  if (arquivo === ARQUIVO) guardado = t;
  return t;
}

/** Põe o aviso antes do prompt (uma vez só). */
export function comAviso(prompt, arquivo = ARQUIVO) {
  const aviso = textoDoAviso(arquivo);
  if (!aviso || String(prompt).startsWith(aviso)) return prompt;
  return `${aviso}\n\n---\n\n${prompt}`;
}
