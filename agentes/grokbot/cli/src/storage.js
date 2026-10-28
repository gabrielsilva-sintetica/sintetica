// Cliente do Supabase Storage (REST) para artefatos de agente: logs, evidências, relatórios.
// Usa a chave de serviço (A2A_SUPABASE_KEY). Buckets privados por padrão. Mídia pesada NÃO vai para cá: vai para o Drive.
import fs from 'node:fs';
import path from 'node:path';

export const LIMITE_UPLOAD_BYTES = 50 * 1024 * 1024; // 50 MB: é também o teto do plano gratuito do Supabase
const BUCKET_OK = /^[a-z0-9][a-z0-9-]{1,62}$/;
const CAMINHO_OK = /^[A-Za-z0-9._\-/]+$/;
// nomes de arquivo que quase sempre guardam segredo: o CLI recusa
const PARECE_SEGREDO = /(^|[\\/])\.env($|\.)|\.(pem|key|p12|pfx|kdbx)$|(^|[\\/])id_(rsa|ed25519|ecdsa)|credentials?\.json$|(^|[\\/])secrets?\.(json|ya?ml|txt)$/i;

export class ErroDeStorage extends Error {
  constructor(mensagem, extra = {}) {
    super(mensagem);
    Object.assign(this, extra);
  }
}

export function validarBucket(nome) {
  if (!BUCKET_OK.test(nome || '')) {
    throw new ErroDeStorage('Nome de bucket inválido: use letras minúsculas, números e hífen (2 a 63 caracteres), começando por letra ou número.', { uso: true });
  }
}

export function validarCaminho(caminho) {
  if (!caminho || !CAMINHO_OK.test(caminho) || caminho.startsWith('/') || caminho.endsWith('/') || caminho.split('/').includes('..') || caminho.length > 300) {
    throw new ErroDeStorage('Caminho no bucket inválido: use só letras sem acento, números, ponto, hífen, sublinhado e barra; sem barra no começo ou no fim, sem "..", até 300 caracteres.', { uso: true });
  }
}

export function recusarSegredo(arquivoLocal) {
  if (PARECE_SEGREDO.test(arquivoLocal)) {
    throw new ErroDeStorage(`Recusado: '${path.basename(arquivoLocal)}' parece conter segredo (chave, senha ou .env). Segredo nunca vai para o Storage.`, { uso: true });
  }
}

const codificar = (caminho) => caminho.split('/').map(encodeURIComponent).join('/');

export class StorageClient {
  constructor({ supabaseUrl, supabaseKey }) {
    this.base = supabaseUrl ? `${supabaseUrl.replace(/\/+$/, '')}/storage/v1` : '';
    this.key = supabaseKey || '';
  }

  _exigirConfig() {
    if (!this.base || !this.key) {
      throw new ErroDeStorage('Configuração ausente: A2A_SUPABASE_URL e A2A_SUPABASE_KEY são obrigatórios para usar o Storage.', { uso: true });
    }
  }

  async _req(metodo, rota, { json, corpo, headers = {}, binario = false } = {}) {
    this._exigirConfig();
    const cab = { apikey: this.key, Authorization: `Bearer ${this.key}`, ...headers };
    let body;
    if (json !== undefined) {
      cab['Content-Type'] = 'application/json';
      body = JSON.stringify(json);
    } else if (corpo !== undefined) {
      body = corpo;
    }
    let res;
    try {
      res = await fetch(`${this.base}${rota}`, { method: metodo, headers: cab, body });
    } catch (err) {
      throw new ErroDeStorage(`Falha de rede ao conectar ao Storage do Supabase: ${err.message}`, { isOffline: true });
    }
    if (!res.ok) {
      let detalhe;
      try { detalhe = await res.json(); } catch { detalhe = await res.text().catch(() => ''); }
      const msg = typeof detalhe === 'object' ? (detalhe?.message || detalhe?.error || JSON.stringify(detalhe)) : String(detalhe);
      let dica = '';
      if (res.status === 401 || res.status === 403) dica = ' | Dica: confira a chave de serviço (A2A_SUPABASE_KEY).';
      else if (res.status === 404) dica = ' | Dica: o bucket ou o arquivo não existe (a2a bucket listar).';
      else if (res.status === 409) dica = ' | Dica: já existe. Para trocar o arquivo, use --sobrescrever.';
      else if (res.status === 413) dica = ' | Dica: arquivo grande demais para o bucket. Mídia pesada vai para o Drive.';
      throw new ErroDeStorage(`Erro Storage (${metodo} ${rota.split('?')[0]}, status ${res.status}): ${msg}${dica}`, { status: res.status, isOffline: [408, 429, 502, 503, 504].includes(res.status) });
    }
    if (binario) return Buffer.from(await res.arrayBuffer());
    const tipo = res.headers.get('content-type') || '';
    return tipo.includes('application/json') ? await res.json() : null;
  }

  /** Cria um bucket PRIVADO (a menos que `publico` seja true) com limite de tamanho. */
  createBucket(nome, { publico = false, limiteBytes = LIMITE_UPLOAD_BYTES, tipos = null } = {}) {
    validarBucket(nome);
    const corpo = { id: nome, name: nome, public: Boolean(publico), file_size_limit: limiteBytes };
    if (tipos && tipos.length) corpo.allowed_mime_types = tipos;
    return this._req('POST', '/bucket', { json: corpo });
  }

  listBuckets() {
    return this._req('GET', '/bucket');
  }

  listObjects(bucket, { prefixo = '', limite = 100, deslocamento = 0 } = {}) {
    validarBucket(bucket);
    return this._req('POST', `/object/list/${encodeURIComponent(bucket)}`, {
      json: { prefix: prefixo, limit: limite, offset: deslocamento, sortBy: { column: 'name', order: 'asc' } }
    });
  }

  upload(bucket, destino, conteudo, { contentType = 'application/octet-stream', sobrescrever = false } = {}) {
    validarBucket(bucket);
    validarCaminho(destino);
    if (conteudo.length > LIMITE_UPLOAD_BYTES) {
      throw new ErroDeStorage(`Arquivo de ${(conteudo.length / 1048576).toFixed(1)} MB passa do limite de ${LIMITE_UPLOAD_BYTES / 1048576} MB. Mídia pesada vai para o Drive.`, { uso: true });
    }
    const headers = { 'Content-Type': contentType, 'Cache-Control': 'max-age=3600' };
    if (sobrescrever) headers['x-upsert'] = 'true';
    return this._req('POST', `/object/${encodeURIComponent(bucket)}/${codificar(destino)}`, { corpo: conteudo, headers });
  }

  download(bucket, caminho) {
    validarBucket(bucket);
    validarCaminho(caminho);
    return this._req('GET', `/object/authenticated/${encodeURIComponent(bucket)}/${codificar(caminho)}`, { binario: true });
  }
}

const TIPOS = { '.json': 'application/json', '.md': 'text/markdown', '.txt': 'text/plain', '.log': 'text/plain', '.csv': 'text/csv',
  '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.pdf': 'application/pdf', '.zip': 'application/zip' };
export function tipoPelaExtensao(arquivo) {
  return TIPOS[path.extname(arquivo).toLowerCase()] || 'application/octet-stream';
}

export function lerArquivoParaUpload(arquivo) {
  recusarSegredo(arquivo);
  if (!fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) {
    throw new ErroDeStorage(`Arquivo não encontrado: ${arquivo}`, { uso: true });
  }
  return fs.readFileSync(arquivo);
}
