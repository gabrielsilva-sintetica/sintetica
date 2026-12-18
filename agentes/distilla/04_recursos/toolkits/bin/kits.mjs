// Mapa dos kits do Distilla: cada kit é uma pasta com scripts (.py, .sh, .mjs, .js). Sem dependência.
// `toolkits/<kit>/` são os kits desta pasta; `ferramentas` e `pecas` vêm de fora dela (auditoria e QA do repositório
// de front-end e o fluxo de peças do painel: GPT → Grok → Antigravity).
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const PASTA_DOS_TOOLKITS = path.resolve(AQUI, '..');
export const RAIZ_DO_REPO = path.resolve(PASTA_DOS_TOOLKITS, '..', '..', '..', '..');

const EXTENSOES = ['.py', '.sh', '.mjs', '.js'];
const EXTERNOS = {
  ferramentas: path.resolve(PASTA_DOS_TOOLKITS, '..', 'ferramentas'),
  pecas: path.join(RAIZ_DO_REPO, 'scripts', 'pecas'),
};

/** Lista os kits e os scripts de cada um: { kit: { pasta, scripts: [nome] } }. */
export function listarKits() {
  const kits = {};
  for (const nome of readdirSync(PASTA_DOS_TOOLKITS).sort()) {
    const pasta = path.join(PASTA_DOS_TOOLKITS, nome);
    if (['bin', 'test', 'node_modules'].includes(nome) || !statSync(pasta).isDirectory()) continue;
    kits[nome] = { pasta, scripts: scriptsDe(pasta) };
  }
  for (const [nome, pasta] of Object.entries(EXTERNOS)) if (existsSync(pasta)) kits[nome] = { pasta, scripts: scriptsDe(pasta) };
  return kits;
}

function scriptsDe(pasta) {
  return readdirSync(pasta)
    .filter((f) => EXTENSOES.includes(path.extname(f)) && statSync(path.join(pasta, f)).isFile())
    .sort();
}

/** Resolve `kit/script` (com ou sem extensão) no caminho do arquivo e no comando que o roda. */
export function resolver(alvo) {
  const [kit, nome] = alvo.split('/');
  const k = listarKits()[kit ?? ''];
  if (!k || !nome) return null;
  const arquivo = k.scripts.find((s) => s === nome || path.parse(s).name === nome);
  if (!arquivo) return null;
  const cheio = path.join(k.pasta, arquivo);
  const ext = path.extname(arquivo);
  // Python sempre com -I (não carrega código da pasta do script nem do diretório atual).
  const comando = ext === '.py' ? ['python', '-I', cheio] : ext === '.sh' ? ['bash', cheio] : ['node', cheio];
  return { kit, arquivo, caminho: cheio, comando };
}
