// Pedido do Gabriel (31/10/2026): "tudo que funcionar, salve no Spider (método, rotina, receita replicável) e/ou na Distilla
// (componente e conhecimento de front-end)". Cada frente fecha com uma memória em docs/memorias (R11); esta checagem lê as
// memórias recentes e aponta as que nem agentes/spider/TREINAMENTO.md nem agentes/distilla/*.md citam (seção 7 do TREINAMENTO).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

export const nome = 'receitas-das-frentes';

/** Parte pura: memórias recentes (nomes de arquivo) e o texto onde as receitas moram → um achado de info com as que faltam. */
export function semReceita(memorias, textoDasReceitas, semAplicavel = new Set()) {
  const faltam = memorias.filter((m) => !semAplicavel.has(m) && !textoDasReceitas.includes(m)).sort();
  if (!faltam.length) return [];
  const lista = faltam.slice(0, 12).join(', ') + (faltam.length > 12 ? ` e mais ${faltam.length - 12}` : '');
  return [{
    gravidade: 'info', alvo: 'receitas-das-frentes', conserto: 'ia', faltam,
    detalhe: `${faltam.length} memória(s) recente(s) sem receita no Spider nem na Distilla: ${lista}`,
    correcao: 'acrescentar o que funcionou em agentes/spider/TREINAMENTO.md (seção 7, método e rotina) ou em agentes/distilla/ (front-end), citando o nome da memória',
  }];
}

// A memória que diz não ter receita aplicável tem uma linha "Receita: não se aplica" (ou "nenhuma", "sem receita"; negrito e
// marcador de lista são aceitos). Ver TREINAMENTO §7.
const DIZ_SEM_RECEITA = /^[\s>*_-]*receita[\s*_]*:[\s*_]*(n[ãa]o se aplica|nenhuma|sem receita|n[ãa]o h[áa])/im;
export const dizSemReceita = (texto) => DIZ_SEM_RECEITA.test(texto);

const MEMORIA = /^\d{4}-\d{2}-\d{2}--.+\.md$/;

export async function checar({ cfg, agora = Date.now(), dias = 2 }) {
  const repo = cfg.repo;
  const pasta = repo && path.join(repo, 'docs', 'memorias');
  if (!pasta || !existsSync(pasta)) return [];
  const limite = new Date(agora - dias * 86400000).toISOString().slice(0, 10);
  const memorias = readdirSync(pasta).filter((f) => MEMORIA.test(f) && f.slice(0, 10) >= limite);
  const ler = (f) => (existsSync(f) && statSync(f).isFile() ? readFileSync(f, 'utf8') : '');
  const distilla = path.join(repo, 'agentes', 'distilla');
  const texto = [
    ler(path.join(repo, 'agentes', 'spider', 'TREINAMENTO.md')),
    ...(existsSync(distilla) ? readdirSync(distilla).filter((f) => f.endsWith('.md')).map((f) => ler(path.join(distilla, f))) : []),
  ].join('\n');
  const semAplicavel = new Set(memorias.filter((m) => dizSemReceita(ler(path.join(pasta, m)))));
  return semReceita(memorias, texto, semAplicavel);
}
