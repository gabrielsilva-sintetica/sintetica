// Memória por projeto do Vega e do Distilla: `painel.memoria` no Supabase (pgvector, migration 20261030150000) com
// embeddings do Gemini (gemini-embedding-001, 768 dimensões, nível gratuito). A busca é híbrida (vetor + palavras,
// inclusive nome de arquivo) e devolve trechos curtos com o caminho: o agente acha o que precisa sem ler arquivo
// inteiro. Sem chave do Gemini, busca só por palavras; sem Supabase, as ferramentas avisam e o resto segue.

export const DIMENSOES = 768;
const MODELO_DE_EMBEDDING = "gemini-embedding-001";
const GEMINI = "https://generativelanguage.googleapis.com/v1beta/models";

export interface ItemDeMemoria {
  projeto?: string | undefined;
  agente?: "vega" | "distilla" | "ambos" | undefined;
  fonte: "md" | "execucao" | "colecao" | "conversa" | "nota" | "whatsapp";
  chave: string;
  titulo?: string | undefined;
  resumo?: string | undefined;
  texto: string;
  caminho?: string | undefined;
  meta?: Record<string, unknown> | undefined;
}

export interface ConsultaDeMemoria {
  consulta: string;
  projeto?: string | undefined;
  agente?: "vega" | "distilla" | undefined;
  fonte?: ItemDeMemoria["fonte"] | undefined;
  k?: number | undefined;
}

export interface MemoriaPort {
  buscar(q: ConsultaDeMemoria): Promise<unknown>;
  gravar(itens: ItemDeMemoria[]): Promise<{ gravados: number; com_embedding: number }>;
  indice(projeto?: string): Promise<unknown>;
}

export interface OpcoesDaMemoria {
  supabaseUrl: string;
  supabaseKey: string;
  geminiApiKey?: string | undefined;
  fetchImpl?: typeof fetch;
}

/** Embeddings em lote (até 100 por chamada). Falha devolve null: a memória segue só com palavras. */
export async function embeddings(
  textos: string[],
  tipo: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
  chave: string | undefined,
  f: typeof fetch = fetch,
): Promise<number[][] | null> {
  if (!chave || textos.length === 0) return null;
  const saida: number[][] = [];
  for (let i = 0; i < textos.length; i += 100) {
    const lote = textos.slice(i, i + 100);
    const r = await f(`${GEMINI}/${MODELO_DE_EMBEDDING}:batchEmbedContents`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": chave },
      body: JSON.stringify({
        requests: lote.map((t) => ({
          model: `models/${MODELO_DE_EMBEDDING}`,
          content: { parts: [{ text: t.slice(0, 8000) }] },
          taskType: tipo,
          outputDimensionality: DIMENSOES,
        })),
      }),
    });
    if (!r.ok) return null;
    const d = (await r.json()) as { embeddings?: { values: number[] }[] };
    if (!d.embeddings || d.embeddings.length !== lote.length) return null;
    saida.push(...d.embeddings.map((e) => e.values));
  }
  return saida;
}

export function criarMemoria(o: OpcoesDaMemoria): MemoriaPort {
  const f = o.fetchImpl ?? fetch;
  const rpc = async (funcao: string, p: unknown): Promise<unknown> => {
    const r = await f(`${o.supabaseUrl}/rest/v1/rpc/${funcao}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        apikey: o.supabaseKey,
        authorization: `Bearer ${o.supabaseKey}`,
        "content-profile": "painel",
      },
      body: JSON.stringify({ p }),
    });
    const corpo = await r.text();
    if (!r.ok) throw new Error(`memória: ${funcao} respondeu ${r.status}: ${corpo.slice(0, 200)}`);
    return corpo ? JSON.parse(corpo) : null;
  };
  return {
    async buscar(q) {
      const emb = await embeddings([q.consulta], "RETRIEVAL_QUERY", o.geminiApiKey, f).catch(() => null);
      return rpc("memoria_buscar", {
        consulta: q.consulta,
        ...(emb ? { embedding: emb[0] } : {}),
        ...(q.projeto ? { projeto: q.projeto } : {}),
        ...(q.agente ? { agente: q.agente } : {}),
        ...(q.fonte ? { fonte: q.fonte } : {}),
        k: q.k ?? 8,
      });
    },
    async gravar(itens) {
      if (itens.length === 0) return { gravados: 0, com_embedding: 0 };
      const emb = await embeddings(
        itens.map((i) => [i.titulo, i.resumo, i.texto].filter(Boolean).join("\n")),
        "RETRIEVAL_DOCUMENT",
        o.geminiApiKey,
        f,
      ).catch(() => null);
      const r = (await rpc(
        "memoria_gravar",
        itens.map((i, n) => ({ ...i, ...(emb ? { embedding: emb[n] } : {}) })),
      )) as { gravados?: number };
      return { gravados: r?.gravados ?? 0, com_embedding: emb ? itens.length : 0 };
    },
    indice(projeto) {
      return rpc("memoria_indice", projeto ? { projeto } : {});
    },
  };
}
