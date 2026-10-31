// Leitura de repositório pelo Cloud Cursor (regra do Gabriel, 31/10: "TODAS as buscas de repositório, leituras, reorganizações,
// merge, commits, pushes.... tudo que envolve repositório ... será através do Cloud Cursor e do Origin, SEMPRE que possível").
// Mesmo contrato do services/agente/src/tools/cursor.ts (API v1 do Cursor): cria um Cloud Agent em SOMENTE LEITURA, que clona o
// repositório na VM dele, e a máquina recebe só o resultado. Contas: CURSOR_API_KEY_SINTETICA (cursor-2, prioritária) e
// CURSOR_API_KEY (cursor-1, reserva); a próxima assume em 400/401/402/403/429/5xx.

export function contasDoCursor(env = process.env) {
  const c = [];
  if (env.CURSOR_API_KEY_SINTETICA) c.push({ rotulo: 'cursor-2', chave: env.CURSOR_API_KEY_SINTETICA });
  if (env.CURSOR_API_KEY) c.push({ rotulo: 'cursor-1', chave: env.CURSOR_API_KEY });
  return c;
}

const TERMINAIS = new Set(['FINISHED', 'COMPLETED', 'FAILED', 'ERROR', 'CANCELLED', 'CANCELED', 'EXPIRED']);
const passaParaAProxima = (s) => [400, 401, 402, 403, 429].includes(s) || s >= 500;
const urlDoRepo = (r) => (/^https?:\/\//.test(r) ? r : `https://github.com/${r}`);

async function chamar(conta, metodo, caminho, corpo, { api, fetchImpl }) {
  const r = await fetchImpl(`${api}${caminho}`, {
    method: metodo,
    headers: { authorization: `Bearer ${conta.chave}`, 'content-type': 'application/json', accept: 'application/json' },
    ...(corpo === undefined ? {} : { body: JSON.stringify(corpo) }),
    signal: AbortSignal.timeout(30_000),
  });
  const texto = await r.text();
  let json = null;
  try { json = JSON.parse(texto); } catch { /* corpo não-JSON */ }
  return { status: r.status, json, texto };
}

/** O texto que vai ao Cloud Agent: árvore atual (a VM pode nascer de um snapshot antigo), modo leitura e o pedido. */
export function promptDeLeitura(pedido, ref = 'main') {
  return [
    `Antes de tudo, rode: git fetch origin ${ref} && git checkout --detach FETCH_HEAD (a VM pode ter nascido de um snapshot antigo).`,
    'SOMENTE LEITURA: não altere nem crie arquivo, não faça commit, branch nem push. Leia o que precisar (comece pelos MDs da pasta e pelo CLAUDE.md) e responda só o que o pedido quer.',
    '', 'PEDIDO:', pedido,
  ].join('\n');
}

/** Pede ao Cursor a leitura de uma parte do repositório. Devolve { ok, texto, conta, agente, segundos } ou { ok: false, erro }. */
export async function lerRepositorio({ repo, ref = 'main', pedido, nome, esperarS = 240, passoMs = 5000, env = process.env, fetchImpl = fetch }) {
  const contas = contasDoCursor(env);
  if (!contas.length) return { ok: false, erro: 'sem chave do Cursor no ambiente (CURSOR_API_KEY_SINTETICA ou CURSOR_API_KEY)' };
  const api = (env.CURSOR_API_URL || 'https://api.cursor.com').replace(/\/+$/, '');
  const ctx = { api, fetchImpl };
  const recusas = [];
  for (const conta of contas) {
    const c = await chamar(conta, 'POST', '/v1/agents', {
      name: nome, prompt: { text: promptDeLeitura(pedido, ref) }, repos: [{ url: urlDoRepo(repo), startingRef: ref }], autoCreatePR: false,
    }, ctx).catch((e) => ({ status: 599, json: null, texto: e.message }));
    const agente = c.json?.agent?.id;
    const runId = c.json?.run?.id;
    if (c.status >= 300 || !agente || !runId) {
      recusas.push(`${conta.rotulo}: HTTP ${c.status} ${String(c.texto).slice(0, 160)}`);
      if (!passaParaAProxima(c.status)) break;
      continue;
    }
    const fim = Date.now() + esperarS * 1000;
    let run = c.json.run;
    while (!TERMINAIS.has(String(run.status || '').toUpperCase()) && Date.now() < fim) {
      await new Promise((r) => setTimeout(r, passoMs));
      const l = await chamar(conta, 'GET', `/v1/agents/${encodeURIComponent(agente)}/runs/${encodeURIComponent(runId)}`, undefined, ctx).catch(() => null);
      if (l?.status === 200 && l.json) run = l.json;
    }
    const estado = String(run.status || '').toUpperCase();
    if (['FINISHED', 'COMPLETED'].includes(estado) && typeof run.result === 'string' && run.result.trim()) {
      return { ok: true, texto: run.result.trim(), conta: conta.rotulo, agente, segundos: typeof run.durationMs === 'number' ? Math.round(run.durationMs / 1000) : null };
    }
    return { ok: false, erro: `Cloud Agent ${agente} (${conta.rotulo}) terminou em ${estado || 'sem estado'} sem resultado`, agente, recusas };
  }
  return { ok: false, erro: `o Cursor recusou em todas as contas: ${recusas.join(' | ')}`, recusas };
}

/** O pedido de leitura de um corpo: o que a seção faz de verdade, em poucas linhas, para o brief visual. */
export function pedidoDeLeitura(d) {
  const onde = d.caminhos?.length ? `as pastas ${d.caminhos.join(', ')}` : 'o repositório inteiro (visão geral)';
  return [
    `Leia ${onde} do repositório e descreva em INGLÊS, em no máximo 600 caracteres e sem listas, o que ${d.tipo === 'secao' ? `a seção "${d.nome}" do projeto ${d.projetoNome}` : `o projeto ${d.projetoNome}`} faz de verdade:`,
    'o que as pessoas fazem nele (telas e fluxos principais), seu tamanho e maturidade (maduro, em obra, mínimo), e 3 elementos físicos concretos que o representariam numa cena (por exemplo portões, torres, pistas, vitrines, cofres).',
    'Responda só o texto, sem introdução e sem citar nomes de arquivos.',
  ].join(' ');
}

/** Corta a resposta do Cursor para caber no brief (uma linha, sem quebra). */
export const resumoDaLeitura = (t) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, 700);
