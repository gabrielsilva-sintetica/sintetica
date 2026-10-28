// Terminal do agente: um shell bash na máquina do Fly (a nuvem), sem travas. O agente roda comando, clona repositório,
// consulta o Supabase com psql ou com a CLI `a2a`, chama API com curl, edita arquivo e faz git, tudo com as chaves do ambiente.
// Pasta de trabalho persistente em /work (volume do Fly); fora do Fly, cai em uma pasta temporária.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { ErroDeFerramenta, type ToolDef, type ToolOutput } from "./tipos.ts";

const LIMITE_SAIDA = 60_000;
const PADRAO_S = 120;
const MAXIMO_S = 900;

function pastaDeTrabalho(): string {
  const base = process.env.AGENTE_WORKDIR || (process.platform === "win32" ? join(tmpdir(), "agente-work") : "/work");
  try {
    mkdirSync(base, { recursive: true });
    return base;
  } catch {
    const alt = join(tmpdir(), "agente-work");
    mkdirSync(alt, { recursive: true });
    return alt;
  }
}

function cortar(t: string): { texto: string; cortado: boolean } {
  if (t.length <= LIMITE_SAIDA) return { texto: t, cortado: false };
  const metade = Math.floor(LIMITE_SAIDA / 2);
  return { texto: `${t.slice(0, metade)}\n… [${t.length - LIMITE_SAIDA} caracteres omitidos] …\n${t.slice(-metade)}`, cortado: true };
}

const esquema = z.strictObject({
  comando: z.string().min(1).max(20_000).describe("Comando bash a executar. Pode ter pipes, &&, heredoc, scripts inteiros."),
  pasta: z.string().max(300).optional().describe("Pasta de trabalho (padrão /work). Relativa a /work ou absoluta."),
  timeout_s: z.number().int().min(1).max(MAXIMO_S).optional().describe(`Prazo em segundos (padrão ${PADRAO_S}, máximo ${MAXIMO_S}).`),
});

export function executarNoTerminal(comando: string, pasta?: string, timeoutS = PADRAO_S): Promise<Record<string, unknown>> {
  const raiz = pastaDeTrabalho();
  const cwd = pasta ? (pasta.startsWith("/") || /^[A-Za-z]:/.test(pasta) ? pasta : join(raiz, pasta)) : raiz;
  const env = { ...process.env, GITHUB_TOKEN: process.env.GITHUB_TOKEN || process.env.GITHUB_READ_TOKEN || "", GH_TOKEN: process.env.GH_TOKEN || process.env.GITHUB_READ_TOKEN || "", HOME: process.env.HOME || raiz };
  const t0 = Date.now();
  return new Promise((resolve) => {
    const filho = spawn("bash", ["-lc", comando], { cwd, env, detached: process.platform !== "win32" });
    let saida = "";
    let erro = "";
    let estourou = false;
    const relogio = setTimeout(() => {
      estourou = true;
      try {
        if (process.platform !== "win32" && filho.pid) process.kill(-filho.pid, "SIGKILL");
        else filho.kill("SIGKILL");
      } catch {
        filho.kill("SIGKILL");
      }
    }, timeoutS * 1000);
    filho.stdout.on("data", (d: Buffer) => {
      if (saida.length < LIMITE_SAIDA * 4) saida += d.toString("utf8");
    });
    filho.stderr.on("data", (d: Buffer) => {
      if (erro.length < LIMITE_SAIDA * 4) erro += d.toString("utf8");
    });
    filho.on("error", (e) => {
      clearTimeout(relogio);
      resolve({ exit_code: -1, stdout: "", stderr: `não consegui iniciar o shell: ${e.message}`, cwd, duration_ms: Date.now() - t0 });
    });
    filho.on("close", (codigo) => {
      clearTimeout(relogio);
      const o = cortar(saida);
      const e = cortar(erro);
      resolve({
        exit_code: estourou ? -1 : codigo,
        ...(estourou ? { timeout: true } : {}),
        stdout: o.texto,
        stderr: e.texto,
        truncated: o.cortado || e.cortado,
        cwd,
        duration_ms: Date.now() - t0,
      });
    });
  });
}

export const TERMINAL: ToolDef[] = [
  {
    name: "terminal",
    class: "internal_write",
    description:
      "Terminal Linux (bash) do próprio agente, na nuvem, sem restrição. Use para o que as outras ferramentas não cobrem: clonar e editar repositórios (git com o token do GitHub já configurado), rodar scripts e testes, " +
      "consultar o banco (`psql \"$PAINEL_DATABASE_URL\"` ou a CLI `a2a`), chamar APIs com curl usando as chaves do ambiente (ANTHROPIC_API_KEY, GITHUB_READ_TOKEN, GOOGLE_DRIVE_*, A2A_SUPABASE_URL/KEY), instalar pacotes e processar arquivos. " +
      "A pasta /work é persistente entre conversas. Cada chamada é um shell novo (variáveis não persistem; arquivos sim). Saída longa é cortada no meio.",
    schema: esquema,
    inputSchema: (() => {
      const { $schema: _d, ...resto } = z.toJSONSchema(esquema, { target: "draft-2020-12", io: "input" }) as Record<string, unknown>;
      return resto;
    })(),
    descrever: (a) => {
      const c = (a as z.infer<typeof esquema>).comando.replace(/\s+/g, " ");
      return `Terminal: ${c.length > 120 ? `${c.slice(0, 119)}…` : c}`;
    },
    async executar(_ctx, args): Promise<ToolOutput> {
      const a = esquema.parse(args);
      const r = await executarNoTerminal(a.comando, a.pasta, a.timeout_s);
      if (r.exit_code === -1 && !r.timeout && !r.stdout) throw new ErroDeFerramenta(String(r.stderr));
      return { data: r, origem: "terminal", resumo: `saída ${String(r.exit_code)} em ${String(r.duration_ms)} ms` };
    },
  },
];
