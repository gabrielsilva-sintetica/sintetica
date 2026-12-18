// O aviso do método do Gabriel (processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md) no início de todo prompt que o Spider monta.
// Texto canônico: docs/integracoes/aviso-do-metodo.txt (fonte única). Na VPS, /opt/spider não leva a pasta docs: o texto vem do
// repositório da frota (SPIDER_REPO, o mesmo que o auditor lê); no repositório, do caminho relativo.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const REL = 'docs/integracoes/aviso-do-metodo.txt';
const CANDIDATOS = [
  process.env.SPIDER_AVISO,
  `${process.env.SPIDER_REPO || '/srv/sintetica/sintetica'}/${REL}`,
  fileURLToPath(new URL(`../../../${REL}`, import.meta.url)),
].filter(Boolean);
let guardado = null;

export function textoDoAviso(candidatos = CANDIDATOS) {
  const padrao = candidatos === CANDIDATOS;
  if (padrao && guardado !== null) return guardado;
  let t = '';
  for (const c of candidatos) {
    try { t = fs.readFileSync(c, 'utf8').trim(); } catch { continue; }
    if (t) break;
  }
  if (padrao && t) guardado = t;
  return t;
}

/** Põe o aviso antes do prompt (uma vez só). */
export function comAviso(prompt, candidatos = CANDIDATOS) {
  const aviso = textoDoAviso(candidatos);
  if (!aviso || String(prompt).startsWith(aviso)) return prompt;
  return `${aviso}\n\n---\n\n${prompt}`;
}
