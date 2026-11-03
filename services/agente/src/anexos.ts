// Anexos e opções do turno (pedido do Gabriel, 2026-10-30: "no chat do VEGA não consigo enviar anexos, preciso de
// todas as opções possíveis da API do Claude"). Cada anexo chega como endereço público do Storage (o navegador sobe o
// arquivo direto, com URL assinada que a painel-api cria) e vira o bloco que o Claude entende:
// - imagem (jpeg, png, gif, webp) -> bloco `image` por URL;
// - PDF -> bloco `document` por URL;
// - texto e código (txt, md, csv, json, código...) -> bloco `document` de texto;
// (sem citações: ligar citações invalida o cache do system e a conversa regravaria a BASE inteira)
// - qualquer outro (Word, Excel, PowerPoint, zip, áudio, outras imagens...) -> sobe na Files API e entra no contêiner
//   da execução de código (`container_upload`), onde o Claude abre com Python.
// As opções ligam as ferramentas do servidor: pesquisa e leitura na web, execução de código e o esforço do pensamento.
import { Anthropic } from "./claude.ts";
import type { Effort } from "./camadas.ts";
import type { AgenteDoChat } from "./gerenciado/agentes.ts";

export interface Anexo {
  url: string;
  nome: string;
  tipo: string;
  tamanho: number;
}

export interface OpcoesDoTurno {
  /** pesquisa e leitura na web (web_search e web_fetch) */
  web?: boolean | undefined;
  /** execução de código no contêiner do Claude (análise de planilhas, gráficos, conversões) */
  codigo?: boolean | undefined;
  /** esforço do pensamento do Vega nesta mensagem */
  esforco?: Effort | undefined;
  /** Quem responde: o Vega de sempre (padrão) ou um agente gerenciado da Claude Platform (`gerenciado/`). */
  agente?: AgenteDoChat | undefined;
}

export type TipoDeAnexo = "imagem" | "pdf" | "texto" | "arquivo";

const IMAGENS = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);
const TEXTO_POR_TIPO = /^(text\/|application\/(json|xml|x-yaml|yaml|javascript|typescript|x-sh|sql|x-sql|csv|x-ndjson|graphql|toml))/;
const TEXTO_POR_EXTENSAO = new Set([
  "txt", "md", "markdown", "csv", "tsv", "json", "jsonl", "ndjson", "xml", "yaml", "yml", "toml", "ini", "conf", "cfg", "env",
  "log", "sql", "graphql", "html", "htm", "css", "scss", "sass", "less", "js", "mjs", "cjs", "jsx", "ts", "tsx", "py", "rb",
  "php", "java", "kt", "kts", "scala", "go", "rs", "c", "h", "cpp", "hpp", "cs", "swift", "m", "sh", "bash", "zsh", "ps1",
  "bat", "lua", "r", "dart", "vue", "svelte", "astro", "dockerfile", "makefile", "gradle", "properties", "srt", "vtt",
]);
/** Texto acima disso vai para o contêiner (lido por código), em vez de entrar inteiro no contexto. */
const MAX_TEXTO_CHARS = 400_000;

const extensao = (nome: string): string => {
  const base = nome.toLowerCase().split("/").pop() ?? "";
  if (base === "dockerfile" || base === "makefile") return base;
  const i = base.lastIndexOf(".");
  return i >= 0 ? base.slice(i + 1) : "";
};

export function tipoDoAnexo(a: Pick<Anexo, "nome" | "tipo">): TipoDeAnexo {
  const t = (a.tipo || "").toLowerCase();
  if (IMAGENS.has(t)) return "imagem";
  if (t === "application/pdf" || extensao(a.nome) === "pdf") return "pdf";
  if (TEXTO_POR_TIPO.test(t) || TEXTO_POR_EXTENSAO.has(extensao(a.nome))) return "texto";
  return "arquivo";
}

export interface PortaDeArquivos {
  /** Sobe o arquivo na Files API do Claude e devolve o `file_id`. */
  enviarArquivo(dados: Uint8Array, nome: string, tipo: string): Promise<string>;
}

/**
 * Os blocos dos anexos (antes do texto da mensagem) e se o turno precisa da execução de código (arquivos que só o
 * contêiner abre). Falha ao baixar ou subir um anexo vira um aviso em texto: o turno segue sem ele.
 */
export async function blocosDosAnexos(
  anexos: readonly Anexo[],
  arquivos: PortaDeArquivos | undefined,
  baixar: typeof fetch = fetch,
): Promise<{ blocos: Anthropic.ContentBlockParam[]; precisaCodigo: boolean }> {
  const blocos: Anthropic.ContentBlockParam[] = [];
  let precisaCodigo = false;
  const aviso = (a: Anexo, motivo: string) =>
    blocos.push({ type: "text", text: `<anexo_indisponivel nome="${a.nome}">${motivo}</anexo_indisponivel>` });

  for (const a of anexos) {
    const tipo = tipoDoAnexo(a);
    if (tipo === "imagem") {
      blocos.push({ type: "image", source: { type: "url", url: a.url } });
      continue;
    }
    if (tipo === "pdf") {
      // sem citações: ligar citações muda o cache do system e a conversa regravaria a BASE inteira (2026-10-30)
      blocos.push({ type: "document", source: { type: "url", url: a.url }, title: a.nome });
      continue;
    }
    if (tipo === "texto") {
      try {
        const r = await baixar(a.url);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const texto = await r.text();
        if (texto.length <= MAX_TEXTO_CHARS && texto.trim()) {
          blocos.push({
            type: "document",
            source: { type: "text", media_type: "text/plain", data: texto },
            title: a.nome,
          });
          continue;
        }
        // grande demais (ou vazio): segue para o contêiner, onde o código lê em partes
      } catch (e) {
        aviso(a, `não consegui baixar o arquivo (${e instanceof Error ? e.message : "erro"}).`);
        continue;
      }
    }
    if (!arquivos) {
      aviso(a, "este tipo de arquivo precisa da execução de código, que não está disponível agora.");
      continue;
    }
    try {
      const r = await baixar(a.url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const dados = new Uint8Array(await r.arrayBuffer());
      const fileId = await arquivos.enviarArquivo(dados, a.nome, a.tipo || "application/octet-stream");
      blocos.push({ type: "text", text: `<anexo nome="${a.nome}" tipo="${a.tipo || "desconhecido"}">Arquivo no contêiner da execução de código; abra com Python para ler.</anexo>` });
      blocos.push({ type: "container_upload", file_id: fileId });
      precisaCodigo = true;
    } catch (e) {
      aviso(a, `não consegui preparar o arquivo (${e instanceof Error ? e.message : "erro"}).`);
    }
  }
  return { blocos, precisaCodigo };
}

/**
 * As ferramentas do servidor, SEMPRE as mesmas em toda chamada do Vega. `tools` vem antes do system no prefixo do
 * cache: ligar a web ou o código só numa mensagem mudava a lista e regravava a BASE inteira (~190 mil tokens, medido em
 * 2026-10-30). As opções da mensagem viram texto (`blocoDeOpcoes`). Com a execução de código junto, as variantes
 * básicas da web, para não haver dois ambientes de código.
 */
export const FERRAMENTAS_DO_SERVIDOR: readonly Anthropic.ToolUnion[] = [
  { type: "code_execution_20260521", name: "code_execution" },
  { type: "web_search_20250305", name: "web_search", max_uses: 8 },
  { type: "web_fetch_20250910", name: "web_fetch", max_uses: 8 },
  // Busca das ferramentas adiadas (as que estão fora do núcleo congelado, `tools/nucleo.ts`).
  { type: "tool_search_tool_regex_20251119", name: "tool_search_tool_regex" },
];

/** O que a pessoa ligou nesta mensagem, em texto (depois do ponto de cache da BASE, não mexe nela). */
export function blocoDeOpcoes(op: OpcoesDoTurno, precisaCodigo: boolean): string {
  const codigo = !!op.codigo || precisaCodigo;
  return `<opcoes_da_mensagem web="${op.web ? "ligada" : "desligada"}" codigo="${codigo ? "ligado" : "desligado"}"/>`;
}
