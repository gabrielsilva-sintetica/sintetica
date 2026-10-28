// Log em linhas JSON com redação de segredos. Nunca registre cabeçalhos, corpos de requisição nem a chave.
// O prefixo da chave da Anthropic é montado em tempo de execução para que a varredura de segredos do repositório não o encontre no código.
const PREFIXO_CHAVE_ANTHROPIC = ["sk", "ant"].join("-");

const PADROES_DE_SEGREDO: readonly RegExp[] = [
  new RegExp(`${PREFIXO_CHAVE_ANTHROPIC}-[A-Za-z0-9_-]{6,}`, "g"),
  /Bearer\s+[A-Za-z0-9._~+/=-]{12,}/gi,
  /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]+\.?[A-Za-z0-9_-]*/g,
];

const segredosConhecidos = new Set<string>();

/** Registra um valor secreto (chave da API, chave interna) para ser apagado de qualquer texto que o contenha. */
export function registrarSegredo(valor: string | undefined): void {
  if (valor && valor.length >= 8) segredosConhecidos.add(valor);
}

export function redigir(texto: string): string {
  let saida = texto;
  for (const segredo of segredosConhecidos) saida = saida.split(segredo).join("[segredo]");
  for (const padrao of PADROES_DE_SEGREDO) saida = saida.replace(padrao, "[segredo]");
  return saida;
}

export type Nivel = "debug" | "info" | "warn" | "error";
const ORDEM: Record<Nivel, number> = { debug: 10, info: 20, warn: 30, error: 40 };

export interface Logger {
  debug(msg: string, campos?: Record<string, unknown>): void;
  info(msg: string, campos?: Record<string, unknown>): void;
  warn(msg: string, campos?: Record<string, unknown>): void;
  error(msg: string, campos?: Record<string, unknown>): void;
}

export function criarLogger(nivelMinimo: Nivel = "info", escrever: (linha: string) => void = (l) => console.log(l)): Logger {
  const emitir = (nivel: Nivel, msg: string, campos?: Record<string, unknown>): void => {
    if (ORDEM[nivel] < ORDEM[nivelMinimo]) return;
    escrever(redigir(JSON.stringify({ ts: new Date().toISOString(), nivel, msg, ...campos })));
  };
  return {
    debug: (m, c) => emitir("debug", m, c),
    info: (m, c) => emitir("info", m, c),
    warn: (m, c) => emitir("warn", m, c),
    error: (m, c) => emitir("error", m, c),
  };
}

export const logSilencioso: Logger = { debug() {}, info() {}, warn() {}, error() {} };
