// O aviso do método do Gabriel (processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md) no início de todo prompt que o executor envia.
// Texto canônico: docs/integracoes/aviso-do-metodo.txt (fonte única; este arquivo só o lê).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { comContextoDoProjeto } from '../../../scripts/worker/pacote.mjs';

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

/**
 * Com `ref.projeto` o prompt vira o pacote do Worker (processo/11): os 2 MDs base do projeto + os parágrafos do remetente.
 * O aviso que o agente pôs na frente sai de dentro do pacote (quem monta o prompt final o repõe uma vez, no começo).
 */
export function comContextoDoPedido(prompt, ref, arquivo = ARQUIVO) {
  if (!ref?.projeto) return prompt;
  const aviso = textoDoAviso(arquivo);
  const limpo = aviso && String(prompt).startsWith(aviso) ? String(prompt).slice(aviso.length).replace(/^\s*(---\s*)?/, '') : prompt;
  return comContextoDoProjeto(limpo, ref);
}
