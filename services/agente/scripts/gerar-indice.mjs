// Gera services/agente/instrucoes/INDICE_DO_REPOSITORIO.md: o mapa do monorepo (pastas, quantidade de arquivos e o que cada uma é),
// para o Vega saber onde procurar sem listar o repositório inteiro. Rode da raiz: node services/agente/scripts/gerar-indice.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const raiz = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).trim();
const arquivos = execFileSync("git", ["ls-files"], { cwd: raiz, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean);

function titulo(dir) {
  for (const nome of ["README.md", "00_LEIA_PRIMEIRO.md", "00_INDICE.md", "LEIA_PRIMEIRO.md"]) {
    const p = path.join(raiz, dir, nome);
    if (existsSync(p)) {
      const linha = readFileSync(p, "utf8").split("\n").find((l) => l.startsWith("# "));
      if (linha) return linha.replace(/^#\s+/, "").slice(0, 110);
    }
  }
  return "";
}

const grupos = new Map();
for (const f of arquivos) {
  const partes = f.split("/");
  const chave = partes.length === 1 ? "(raiz)" : partes.length === 2 ? partes[0] : `${partes[0]}/${partes[1]}`;
  grupos.set(chave, (grupos.get(chave) ?? 0) + 1);
}
const profundas = ["apps", "packages", "services", "crates", "agentes", "docs", "painel", "processo", "contexto", "a2a", "continuidade", "supabase", "infra"];
const linhas = [];
for (const [dir, n] of [...grupos.entries()].sort()) {
  if (dir === "(raiz)") continue;
  const topo = dir.split("/")[0];
  if (dir.includes("/") && !profundas.includes(topo)) continue;
  const t = titulo(dir);
  linhas.push(`| \`${dir}/\` | ${n} | ${t} |`);
}
const raizArquivos = arquivos.filter((f) => !f.includes("/")).join(", ");
const md = `# Índice do repositório (gerado: não edite à mão)

Repositório \`gabrielsilva-sintetica/sintetica\` (privado). Gerado por \`node services/agente/scripts/gerar-indice.mjs\` a partir de \`git ls-files\`; para ver o estado de agora, use \`git ls-files\` ou \`rg\` no terminal (clone em \`/work/sintetica\`).

Arquivos na raiz: ${raizArquivos}

| Pasta | Arquivos | O que é |
|---|---|---|
${linhas.join("\n")}

Onde começar: \`CLAUDE.md\` → \`processo/00_INDICE.md\` → \`a2a/00_LEIA_PRIMEIRO.md\` → \`painel/README.md\`. Contratos em \`painel/contratos/\`; integrações em \`docs/integracoes/\`; infra e chaves (só nomes) em \`docs/ambiente/\`.
`;
const destino = path.join(raiz, "services/agente/instrucoes/INDICE_DO_REPOSITORIO.md");
writeFileSync(destino, md, "utf8");
console.log(`índice: ${linhas.length} pastas, ${md.length} caracteres -> ${destino}`);
