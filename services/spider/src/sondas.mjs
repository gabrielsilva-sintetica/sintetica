// Debugging por máquina interna: o que o Spider confere sozinho, sem IA e sem esperar alguém reclamar.
//  - sondas HTTP dos serviços (painel, API no Fly, Supabase): caiu? lento?
//  - recursos da própria máquina (memória, disco, carga): a VPS aguenta o que está rodando?
//  - checagens que entram por arquivo (`checagens/*.mjs` ou $SPIDER_CHECAGENS_DIR): cada incidente resolvido vira uma
//    checagem nova, sem mexer no núcleo.
import { readdirSync, statfsSync, existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { log } from './util.mjs';

/** Uma sonda HTTP. `cabecalhos: 'supabase'` manda a chave de serviço. 2xx e 3xx contam como no ar; 401 e 404 em /rest/v1/ também respondem. */
export async function sondar(sonda, cfg, fetchImpl = fetch, relogio = () => Date.now()) {
  const inicio = relogio();
  try {
    const cabecalhos = sonda.cabecalhos === 'supabase' ? { apikey: cfg.supabaseKey ?? '', Authorization: `Bearer ${cfg.supabaseKey ?? ''}` } : {};
    const r = await fetchImpl(sonda.url, { method: 'GET', headers: cabecalhos, redirect: 'manual', signal: AbortSignal.timeout(10_000) });
    const ms = relogio() - inicio;
    return { nome: sonda.nome, url: sonda.url, ok: r.status < 500, status: r.status, ms };
  } catch (e) {
    return { nome: sonda.nome, url: sonda.url, ok: false, status: 0, ms: relogio() - inicio, erro: String(e?.cause?.code ?? e?.name ?? e?.message ?? e) };
  }
}

export async function sondarTudo(cfg, fetchImpl = fetch) {
  return Promise.all(cfg.sondas.map((s) => sondar(s, cfg, fetchImpl)));
}

/** Achados das sondas: serviço fora é alerta; lento (> 4 s) é aviso. */
export function achadosDasSondas(resultados) {
  const achados = [];
  for (const s of resultados) {
    if (!s.ok) {
      achados.push({ check: 'servico_fora', gravidade: 'alerta', alvo: s.nome, conserto: 'ia',
        detalhe: `${s.nome} (${s.url}) ${s.status ? `respondeu ${s.status}` : `não respondeu (${s.erro ?? 'sem resposta'})`} em ${s.ms} ms` });
    } else if (s.ms > 4000) {
      achados.push({ check: 'servico_lento', gravidade: 'aviso', alvo: s.nome, conserto: 'nenhum',
        detalhe: `${s.nome} respondeu em ${s.ms} ms (acima de 4 s)` });
    }
  }
  return achados;
}

/** Recursos da máquina onde o Spider roda. As partes do SO entram por parâmetro para o teste. */
export function recursosDaMaquina(cfg, so = os, fsMedir = (p) => statfsSync(p)) {
  const total = so.totalmem();
  const livre = so.freemem();
  const memoriaPct = total ? Math.round(((total - livre) / total) * 100) : 0;
  const nucleos = Math.max(1, so.cpus().length);
  const carga = so.loadavg()[0];
  let discoPct = null;
  try {
    const s = fsMedir(cfg.pasta && existsSync(cfg.pasta) ? cfg.pasta : '/');
    discoPct = s.blocks ? Math.round(((s.blocks - s.bavail) / s.blocks) * 100) : null;
  } catch { /* sem statfs (outro SO): segue sem a medida de disco */ }
  return { host: so.hostname(), plataforma: so.platform(), nucleos, memoriaPct, cargaPorNucleo: Number((carga / nucleos).toFixed(2)), discoPct, ativoHoras: Number((so.uptime() / 3600).toFixed(1)) };
}

export function achadosDosRecursos(r, cfg) {
  const achados = [];
  if (r.memoriaPct >= cfg.memoriaPct) achados.push({ check: 'maquina_memoria', gravidade: 'aviso', alvo: r.host, conserto: 'nenhum', detalhe: `${r.host}: memória em ${r.memoriaPct}%` });
  if (r.discoPct !== null && r.discoPct >= cfg.discoPct) achados.push({ check: 'maquina_disco', gravidade: 'aviso', alvo: r.host, conserto: 'nenhum', detalhe: `${r.host}: disco em ${r.discoPct}%` });
  if (r.cargaPorNucleo >= 2) achados.push({ check: 'maquina_carga', gravidade: 'aviso', alvo: r.host, conserto: 'nenhum', detalhe: `${r.host}: carga de ${r.cargaPorNucleo} por núcleo` });
  return achados;
}

/** Carrega as checagens de arquivo (cada uma: `export const nome` e `export async function checar(ctx) → achados[]`). */
export async function carregarChecagens(pasta) {
  if (!pasta || !existsSync(pasta)) return [];
  const checagens = [];
  for (const arq of readdirSync(pasta).filter((f) => f.endsWith('.mjs')).sort()) {
    try {
      const m = await import(pathToFileURL(path.join(pasta, arq)).href);
      if (typeof m.checar === 'function') checagens.push({ nome: m.nome ?? arq, checar: m.checar });
    } catch (e) {
      log('erro', 'checagem não carregou', { arquivo: arq, erro: String(e?.message ?? e) });
    }
  }
  return checagens;
}

/** Roda as checagens; uma que quebra vira um achado de info (nunca derruba a ronda). */
export async function rodarChecagens(checagens, ctx) {
  const achados = [];
  for (const c of checagens) {
    try {
      for (const a of (await c.checar(ctx)) ?? []) achados.push({ conserto: 'ia', ...a, check: a.check ?? `checagem_${c.nome}` });
    } catch (e) {
      achados.push({ check: 'checagem_quebrou', gravidade: 'info', alvo: c.nome, conserto: 'nenhum', detalhe: `A checagem ${c.nome} falhou: ${String(e?.message ?? e)}` });
    }
  }
  return achados;
}
