// Confere o padrão de índice em todas as pastas (design/modelo-de-conceito.md §Padrão de índice).
//
// Para cada pasta do repositório: existe README.md? ele sobe ao índice do pai (link "../README.md")? ele cita por nome
// cada arquivo e subpasta da pasta?
// Fora da conferência: .git, node_modules, .next, pastas ocultas e o conteúdo de cada clone em repos_ref/<nome>/.
// Uso: node ferramentas/conferir-indices.mjs [--conferir]   (--conferir: código 1 se houver falha)
// Só lê arquivos deste repositório; não escreve nada, não usa rede nem dependências.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const IGNORAR = new Set(['.git', 'node_modules', '.next']);
const falhas = [];
let pastas = 0;

function conferir(dir) {
  pastas++;
  const rel = relative(RAIZ, dir) || '.';
  const itens = readdirSync(dir).filter((f) => !f.startsWith('.') && !IGNORAR.has(f)).sort();
  const indice = join(dir, 'README.md');
  if (!existsSync(indice)) falhas.push(`${rel}: sem README.md`);
  else {
    const t = readFileSync(indice, 'utf8');
    if (dir !== RAIZ && !t.includes('../README.md')) falhas.push(`${rel}/README.md: não sobe ao índice do pai (../README.md)`);
    const faltam = itens.filter((f) => f !== 'README.md' && !t.includes(f));
    if (faltam.length) falhas.push(`${rel}/README.md: não cita ${faltam.join(', ')}`);
  }
  for (const f of itens) {
    const p = join(dir, f);
    if (!statSync(p).isDirectory()) continue;
    if (relative(RAIZ, dir) === 'repos_ref') continue; // cada clone tem o próprio índice; o de repos_ref é o MANIFESTO
    conferir(p);
  }
}
conferir(RAIZ);
console.log(`pastas: ${pastas} · falhas: ${falhas.length}`);
for (const f of falhas) console.log('  - ' + f);
if (process.argv.includes('--conferir') && falhas.length) process.exit(1);
