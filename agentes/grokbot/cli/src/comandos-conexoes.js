// a2a conexoes mapa [slug] [--lista]: imprime o Mapa das conexões (docs/ambiente/MAPA_DAS_CONEXOES.md). Local, sem rede.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REL = path.join('docs', 'ambiente', 'MAPA_DAS_CONEXOES.md');

/** Acha o MD: A2A_REPO_DIR, a pasta atual (e as de cima) ou o repositório que contém esta CLI. */
export function acharMapa(env = process.env, cwd = process.cwd()) {
  const aqui = path.dirname(fileURLToPath(import.meta.url));
  const candidatos = [];
  if (env.A2A_REPO_DIR) candidatos.push(path.join(env.A2A_REPO_DIR, REL));
  for (let d = cwd; ; d = path.dirname(d)) {
    candidatos.push(path.join(d, REL));
    if (path.dirname(d) === d) break;
  }
  candidatos.push(path.join(aqui, '..', '..', '..', '..', REL));
  return candidatos.find((c) => existsSync(c));
}

/** Seções `### slug` do mapa: [{ slug, texto }]. */
export function secoesDoMapa(md) {
  const partes = md.split(/^### /m).slice(1);
  return partes.map((p) => ({ slug: p.split('\n', 1)[0].trim(), texto: '### ' + p.replace(/\n## [\s\S]*$/, '').trimEnd() }));
}

export function executarConexoes(positional, flags, ctx = {}) {
  const sub = positional[1] ?? 'mapa';
  if (sub !== 'mapa') return { exit: 2, saida: { error: 'entrada_invalida', message: "Use: a2a conexoes mapa [slug] [--lista]" } };
  const arq = acharMapa(ctx.env, ctx.cwd);
  if (!arq) return { exit: 1, saida: { error: 'mapa_nao_encontrado', message: `${REL} não achado (defina A2A_REPO_DIR)` } };
  const md = readFileSync(arq, 'utf8');
  const secoes = secoesDoMapa(md);
  if (flags.lista) return { exit: 0, texto: secoes.map((s) => s.slug).join('\n') };
  const slug = positional[2];
  if (slug) {
    const s = secoes.find((x) => x.slug === slug);
    if (!s) return { exit: 1, saida: { error: 'sem_entrada', message: `'${slug}' não está no mapa; slugs: ${secoes.map((x) => x.slug).join(', ')}` } };
    return { exit: 0, texto: s.texto };
  }
  return { exit: 0, texto: md };
}
