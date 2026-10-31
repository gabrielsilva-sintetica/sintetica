// Aperto de mão MCP por stdio: initialize + tools/list; imprime os nomes das ferramentas e encerra.
// Uso: node mcp-aperto-de-mao.mjs "npx -y pacote@versao [args]"   (stdio; servidores remotos/HTTP não)
// Prova que o servidor sobe nesta máquina e lista as ferramentas ANTES de pôr no .mcp.json. Doc 19 §1.
import { spawn } from "node:child_process";

const cmd = process.argv[2];
const filho = spawn(cmd, { shell: true, stdio: ["pipe", "pipe", "pipe"] });
let buffer = "";
let erro = "";
const enviar = (m) => filho.stdin.write(JSON.stringify(m) + "\n");
const fim = (codigo, msg) => {
  console.log(msg);
  filho.kill();
  process.exit(codigo);
};
setTimeout(() => fim(1, `TEMPO ESGOTADO (${cmd})\n${erro.slice(-800)}`), 180000);
filho.stderr.on("data", (d) => (erro += d));
filho.stdout.on("data", (d) => {
  buffer += d;
  let i;
  while ((i = buffer.indexOf("\n")) >= 0) {
    const linha = buffer.slice(0, i).trim();
    buffer = buffer.slice(i + 1);
    if (!linha.startsWith("{")) continue;
    const m = JSON.parse(linha);
    if (m.id === 1) {
      console.log(`servidor: ${m.result?.serverInfo?.name} ${m.result?.serverInfo?.version}`);
      enviar({ jsonrpc: "2.0", method: "notifications/initialized" });
      enviar({ jsonrpc: "2.0", id: 2, method: "tools/list" });
    } else if (m.id === 2) {
      const nomes = (m.result?.tools ?? []).map((t) => t.name);
      fim(0, `${nomes.length} ferramentas: ${nomes.join(", ")}`);
    }
  }
});
enviar({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "teste-aperto-de-mao", version: "0" } },
});
