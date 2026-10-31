// Medidas dos rituais por worktree (sem IA): o que o Git mostra e o Spider cruza com os rituais do Gabriel (MD de execução
// mexido, memória ao fim, higiene depois do merge). Funções puras (`analisarWorktree`, `lerWorktrees`) para teste com
// saídas de git fabricadas; `medir` junta tudo com o git de verdade.
import { execFileSync } from 'node:child_process';

/** Linhas de `git worktree list --porcelain` → [{ caminho, branch }]. */
export function lerWorktrees(saida) {
  const itens = [];
  let atual = null;
  for (const linha of saida.split(/\r?\n/)) {
    if (linha.startsWith('worktree ')) {
      atual = { caminho: linha.slice(9).trim(), branch: null };
      itens.push(atual);
    } else if (linha.startsWith('branch ') && atual) {
      atual.branch = linha.slice(7).trim().replace(/^refs\/heads\//, '');
    }
  }
  return itens;
}

const MD_DE_EXECUCAO = /docs\/diario\/execucoes\/.*MD_EXECUCAO\.md$/i;
const MEMORIA = /^docs\/memorias\/\d{4}-\d{2}-\d{2}--.+\.md$/;

/** Mede uma worktree a partir das saídas do git (já executadas): arquivos do status, do diff contra a origin/main, contagens. */
export function analisarWorktree({ caminho, branch, status, diffNomes, aFrente, atras, ultimoCommit, principal }) {
  const sujos = status.split(/\r?\n/).filter((l) => l.trim());
  const nomes = [
    ...diffNomes.split(/\r?\n/).map((l) => l.trim()).filter(Boolean),
    ...sujos.map((l) => l.slice(3).trim().replace(/^"|"$/g, '')),
  ].map((n) => n.replace(/\\/g, '/'));
  return {
    worktree: caminho.split(/[\\/]/).filter(Boolean).pop(),
    branch,
    principal: Boolean(principal),
    sujo: sujos.length,
    a_frente: aFrente,
    atras,
    ultimo_commit_em: ultimoCommit || null,
    md_execucao_tocado: nomes.some((n) => MD_DE_EXECUCAO.test(n)),
    memoria_tocada: nomes.some((n) => MEMORIA.test(n)),
    mesclada: aFrente === 0 && !principal,
  };
}

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const tenta = (fn, padrao) => {
  try { return fn(); } catch { return padrao; }
};

/** Mede todas as worktrees do repositório que contém `raiz`. Só lê (git status, rev-list, diff, log). */
export function medir(raiz) {
  const todas = lerWorktrees(git(raiz, 'worktree', 'list', '--porcelain'));
  return todas.map((w, i) => {
    const cwd = w.caminho;
    const principal = i === 0;
    const aFrente = Number(tenta(() => git(cwd, 'rev-list', '--count', 'origin/main..HEAD'), '0'));
    const atras = Number(tenta(() => git(cwd, 'rev-list', '--count', 'HEAD..origin/main'), '0'));
    return analisarWorktree({
      caminho: cwd,
      branch: w.branch,
      principal,
      status: tenta(() => git(cwd, 'status', '--porcelain'), ''),
      diffNomes: tenta(() => git(cwd, 'diff', '--name-only', 'origin/main...HEAD'), ''),
      aFrente,
      atras,
      ultimoCommit: tenta(() => git(cwd, 'log', '-1', '--format=%cI'), ''),
    });
  });
}
