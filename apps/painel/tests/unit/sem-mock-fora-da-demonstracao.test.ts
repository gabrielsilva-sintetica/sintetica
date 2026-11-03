// B9-3: nenhuma tela importa mock-*/fixtures fora do ramo de demonstração.
// Ramo de demonstração = arquivo `demonstracao.ts` (por tela) ou pasta `demo/`, carregado por import dinâmico
// atrás de emDemonstracao() / useEmDemonstracao().
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const PASTAS = ['features', 'app/(painel)', 'lib'];

interface Importacao {
  especificador: string;
  dinamico: boolean;
  soTipo: boolean;
}

function importacoes(codigo: string): Importacao[] {
  const achados: Importacao[] = [];
  const estatico = /(?:^|[\s;])(import|export)\s+(type\s+)?([^'";]*?)\s*from\s*['"]([^'"]+)['"]/g;
  for (const m of codigo.matchAll(estatico)) {
    achados.push({ especificador: m[4], dinamico: false, soTipo: !!m[2] });
  }
  for (const m of codigo.matchAll(/(?:^|[\s;])import\s*['"]([^'"]+)['"]/g)) {
    achados.push({ especificador: m[1], dinamico: false, soTipo: false });
  }
  for (const m of codigo.matchAll(/\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    achados.push({ especificador: m[1], dinamico: true, soTipo: false });
  }
  for (const m of codigo.matchAll(/\brequire\(\s*['"]([^'"]+)['"]\s*\)/g)) {
    achados.push({ especificador: m[1], dinamico: false, soTipo: false });
  }
  return achados;
}

const ultimoSegmento = (spec: string) => (spec.split('/').pop() ?? '').replace(/\.(t|j)sx?$/, '');
// mock-flag é a marca "o BFF devolveu exemplo" (não é dado de exemplo)
const ehFixture = (spec: string) => /^(fixtures?|mocks?|mock-(?!flag$).+)$/.test(ultimoSegmento(spec));
function ehModuloDeDemonstracao(spec: string): boolean {
  const partes = spec.split('/');
  const ultimo = ultimoSegmento(spec);
  if (ultimo === 'demonstracao') return true;
  // pasta demo/ (a chave em si, lib/demo, tem "demo" só como último segmento e não conta)
  return partes.slice(0, -1).includes('demo');
}

/** Arquivos do ramo de demonstração e os próprios arquivos de exemplo podem importar exemplos. */
function estaNoRamoDeDemonstracao(arquivo: string): boolean {
  const caminho = arquivo.split(sep).join('/');
  const base = ultimoSegmento(caminho);
  return base === 'demonstracao' || /(^|\/)demo\//.test(caminho) || ehFixture(base);
}

export function analisarArquivo(arquivo: string, codigo: string): string[] {
  if (estaNoRamoDeDemonstracao(arquivo)) return [];
  const problemas: string[] = [];
  const temChave = /\b(use)?[eE]mDemonstracao\(/.test(codigo) || /\buseEmDemonstracao\b/.test(codigo);
  for (const imp of importacoes(codigo)) {
    if (imp.soTipo) continue;
    if (ehFixture(imp.especificador)) {
      problemas.push(`${arquivo}: importa exemplo "${imp.especificador}" fora do ramo de demonstração`);
    } else if (ehModuloDeDemonstracao(imp.especificador)) {
      if (!imp.dinamico) problemas.push(`${arquivo}: import estático do ramo de demonstração "${imp.especificador}"`);
      else if (!temChave) problemas.push(`${arquivo}: import dinâmico de "${imp.especificador}" sem checar emDemonstracao()`);
    }
  }
  return problemas;
}

function listar(pasta: string): string[] {
  const saida: string[] = [];
  for (const nome of readdirSync(pasta)) {
    const completo = join(pasta, nome);
    if (statSync(completo).isDirectory()) {
      if (nome === 'node_modules' || nome === '.next') continue;
      saida.push(...listar(completo));
    } else if (/\.(ts|tsx)$/.test(nome) && !/\.d\.ts$/.test(nome)) {
      saida.push(completo);
    }
  }
  return saida;
}

describe('B9-3: exemplos só no ramo de demonstração', () => {
  it('o analisador pega import de fixtures/mock fora da demonstração (prova de que o teste enxerga)', () => {
    expect(analisarArquivo('features/x/useX.ts', "import { A } from './fixtures';")).toHaveLength(1);
    expect(analisarArquivo('features/x/index.ts', "export * from './fixtures';")).toHaveLength(1);
    expect(analisarArquivo('app/(painel)/p/page.tsx', "import { M } from '../../../features/colab/mock-colab';")).toHaveLength(1);
    expect(analisarArquivo('lib/a.ts', "const m = await import('./mock-data');")).toHaveLength(1);
    expect(analisarArquivo('features/x/useX.ts', "import { d } from './demonstracao';")).toHaveLength(1);
    expect(analisarArquivo('features/x/useX.ts', "const m = await import('./demonstracao');")).toHaveLength(1); // sem a chave
    expect(analisarArquivo('features/x/useX.ts', "import {\n  A,\n  B,\n} from './fixtures';")).toHaveLength(1);
  });

  it('o analisador aceita o desenho correto (chave + import dinâmico) e import só de tipos', () => {
    const ok = "import { emDemonstracao } from '../../lib/demo';\nif (emDemonstracao()) { const m = await import('./demonstracao'); }";
    expect(analisarArquivo('features/x/useX.ts', ok)).toEqual([]);
    expect(analisarArquivo('features/x/useX.ts', "import type { T } from './fixtures';")).toEqual([]);
    expect(analisarArquivo('features/x/demonstracao.ts', "const f = await import('./fixtures');")).toEqual([]);
    expect(analisarArquivo('features/chat/demo/ChatDemo.tsx', "import { D } from './demo-scenarios';")).toEqual([]);
  });

  it('nenhum arquivo de features/*, app/(painel)/* e lib/ importa exemplos fora do ramo de demonstração', () => {
    const arquivos = PASTAS.flatMap((p) => listar(join(RAIZ, p)));
    expect(arquivos.length).toBeGreaterThan(50);
    const problemas = arquivos.flatMap((a) => analisarArquivo(relative(RAIZ, a), readFileSync(a, 'utf8')));
    expect(problemas).toEqual([]);
  });

  it('cada tela do grupo (painel) está sob o layout que monta a faixa de demonstração', () => {
    const layout = readFileSync(join(RAIZ, 'app/(painel)/layout.tsx'), 'utf8');
    expect(layout).toMatch(/<DemoBanner\s*\/>/);
    const telas = readdirSync(join(RAIZ, 'app/(painel)'))
      .filter((n) => statSync(join(RAIZ, 'app/(painel)', n)).isDirectory())
      .filter((n) => readdirSync(join(RAIZ, 'app/(painel)', n)).some((f) => f === 'page.tsx'));
    expect(telas.sort()).toEqual(['agentes', 'auditoria', 'chat', 'clientes', 'colab', 'comando', 'conexoes', 'continuidade', 'contas', 'creditos', 'custos', 'edwin', 'execucoes', 'guia', 'notificacoes', 'projetos', 'spider', 'tarefas', 'universo', 'vega', 'vms', 'vps', 'workers']);
  });
});
