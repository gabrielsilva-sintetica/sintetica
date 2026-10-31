// Supabase pela REST com a chave de serviço: funções do schema `painel` (RPC, parâmetro `p jsonb`) e o Storage.
import fs from 'node:fs';

export function criarSupabase(cfg, fetchImpl = fetch) {
  const cab = { apikey: cfg.supabaseChave, authorization: `Bearer ${cfg.supabaseChave}` };

  async function rpc(funcao, p = {}) {
    const r = await fetchImpl(`${cfg.supabaseUrl}/rest/v1/rpc/${funcao}`, {
      method: 'POST',
      headers: { ...cab, 'content-type': 'application/json', 'content-profile': 'painel' },
      body: JSON.stringify({ p }),
      signal: AbortSignal.timeout(60_000),
    });
    const texto = await r.text();
    if (!r.ok) throw new Error(`${funcao}: HTTP ${r.status} ${texto.slice(0, 300)}`);
    return texto ? JSON.parse(texto) : null;
  }

  async function garantirBucket() {
    const r = await fetchImpl(`${cfg.supabaseUrl}/storage/v1/bucket`, {
      method: 'POST',
      headers: { ...cab, 'content-type': 'application/json' },
      body: JSON.stringify({ id: cfg.bucket, name: cfg.bucket, public: true }),
    });
    if (r.ok) return 'criado';
    const t = await r.text();
    if (/already exists|Duplicate|409/i.test(t) || r.status === 409) return 'existe';
    throw new Error(`bucket ${cfg.bucket}: HTTP ${r.status} ${t.slice(0, 200)}`);
  }

  /** Sobe um arquivo (ou Buffer) para `<bucket>/<caminho>`, substituindo. */
  async function subir(caminho, conteudo, tipo, cache = 'public, max-age=31536000, immutable') {
    const corpo = typeof conteudo === 'string' ? fs.readFileSync(conteudo) : conteudo;
    const r = await fetchImpl(`${cfg.supabaseUrl}/storage/v1/object/${cfg.bucket}/${caminho}`, {
      method: 'POST',
      headers: { ...cab, 'content-type': tipo, 'x-upsert': 'true', 'cache-control': cache },
      body: corpo,
      signal: AbortSignal.timeout(120_000),
    });
    if (!r.ok) throw new Error(`subir ${caminho}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    return publico(caminho);
  }

  async function listar(prefixo) {
    const r = await fetchImpl(`${cfg.supabaseUrl}/storage/v1/object/list/${cfg.bucket}`, {
      method: 'POST',
      headers: { ...cab, 'content-type': 'application/json' },
      body: JSON.stringify({ prefix: prefixo, limit: 1000 }),
    });
    return r.ok ? r.json() : [];
  }

  async function apagar(caminhos) {
    if (!caminhos.length) return 0;
    const r = await fetchImpl(`${cfg.supabaseUrl}/storage/v1/object/${cfg.bucket}`, {
      method: 'DELETE',
      headers: { ...cab, 'content-type': 'application/json' },
      body: JSON.stringify({ prefixes: caminhos }),
    });
    return r.ok ? (await r.json()).length : 0;
  }

  const publico = (caminho) => `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.bucket}/${caminho}`;

  return { rpc, garantirBucket, subir, listar, apagar, publico };
}
