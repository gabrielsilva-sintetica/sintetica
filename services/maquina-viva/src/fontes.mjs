// De onde a máquina tira o dado real: projetos do painel (painel.list_projects), seções dos repositórios (varredura da
// frente projetos-dos-planetas, por comando ou função do banco), o catálogo estático de peças, o índice da pirâmide no
// bucket e o registro da própria máquina (painel.galaxia_pecas).
import fs from 'node:fs';
import path from 'node:path';
import { idsDoCatalogo } from './plano.mjs';
import { rodar, ultimoJson } from './linha.mjs';

/** Normaliza o que a varredura devolver: lista de seções, ou { secoes: [...] }, ou { <projeto>: [...] }. */
export function normalizarSecoes(bruto) {
  const lista = Array.isArray(bruto) ? bruto
    : Array.isArray(bruto?.secoes) ? bruto.secoes
      : Array.isArray(bruto?.items) ? bruto.items
        : bruto && typeof bruto === 'object'
          ? Object.entries(bruto).flatMap(([projeto, v]) => (Array.isArray(v) ? v.map((s) => ({ projeto, ...s })) : []))
          : [];
  return lista.map((s) => ({
    projeto: s.projeto ?? (typeof s.project === 'object' ? s.project?.slug : s.project) ?? s.projeto_slug,
    secao: s.secao ?? s.slug ?? s.section,
    nome: s.nome ?? s.name ?? s.secao ?? s.slug,
    tipo: s.tipo ?? s.kind ?? null,
    descricao: s.descricao ?? s.description ?? s.resumo ?? s.summary ?? '',
    caminhos: s.caminhos ?? s.repo_paths ?? s.paths ?? (s.caminho ? [s.caminho] : s.path ? [s.path] : []),
    status: s.status ?? 'active',
    repoUrl: s.repo_url ?? s.repoUrl ?? null,
    arquivos: Number(s.files ?? s.arquivos ?? 0),
    porque: s.porque ?? '',
    atividade: Number(s.agents_busy ?? 0) * 1000 + Number(s.commits_30d ?? s.commits ?? 0),
  })).filter((s) => s.projeto && s.secao && s.status !== 'archived');
}

export function criarFontes(cfg, sb, { log = () => {}, fetchImpl = fetch } = {}) {
  async function projetos() {
    const r = await sb.rpc('list_projects', {});
    return Array.isArray(r) ? r : r?.items || [];
  }

  /**
   * A varredura da frente projetos-dos-planetas (scripts/galaxia/varrer_secoes.py) grava as seções no banco e diz o que é
   * novo; a máquina a roda no começo do ciclo (percebe pasta nova no repositório) e lê o resultado pela função do banco.
   */
  async function secoes() {
    const avisos = [];
    let daVarredura = null;
    if (cfg.varreduraCmd) {
      const [cmd, ...args] = cfg.varreduraCmd.split(' ').filter(Boolean);
      const r = await rodar(cmd, args, { cwd: cfg.raiz, timeoutMin: 20 });
      const json = (() => { try { return JSON.parse(r.out); } catch { return ultimoJson(r.out); } })();
      if (r.ok && json) {
        daVarredura = normalizarSecoes(json);
        log('fontes.varredura', { secoes: daVarredura.length, novas: (json.novas || []).length, arquivadas: (json.arquivadas || []).length });
      } else avisos.push(`varredura (${cfg.varreduraCmd}): ${(r.err || r.out).trim().slice(-300) || 'sem JSON'}`);
    }
    if (cfg.secoesRpc) {
      try { return { secoes: normalizarSecoes(await sb.rpc(cfg.secoesRpc, {})), avisos }; } catch (e) { avisos.push(`seções pelo banco (${cfg.secoesRpc}): ${e.message}`); }
    }
    if (daVarredura) return { secoes: daVarredura, avisos };
    if (!cfg.secoesRpc && !cfg.varreduraCmd) avisos.push('seções: nenhuma fonte configurada (MAQUINA_SECOES_RPC ou MAQUINA_VARREDURA_CMD)');
    return { secoes: [], avisos };
  }

  /** O que a empresa faz, de `contexto/projetos/<projeto>.md` (trecho do começo): números e fatos reais para o sujeito da peça. */
  function contextos(projetos) {
    const m = {};
    for (const p of projetos) {
      const arq = path.join(cfg.raiz, 'contexto/projetos', `${p.slug}.md`);
      if (fs.existsSync(arq)) m[p.slug] = fs.readFileSync(arq, 'utf8').replace(/\s+/g, ' ').trim().slice(0, 1800);
    }
    return m;
  }

  function catalogo() {
    const arq = path.join(cfg.raiz, 'apps/painel/components/pecas/catalogo.ts');
    return idsDoCatalogo(fs.existsSync(arq) ? fs.readFileSync(arq, 'utf8') : '');
  }

  async function indice() {
    const r = await fetchImpl(`${cfg.supabaseUrl}/storage/v1/object/public/${cfg.bucket}/indice.json?t=${Date.now()}`, { signal: AbortSignal.timeout(30_000) });
    return r.ok ? r.json() : { contrato: 1, corpos: {} };
  }

  async function registros() {
    const r = await sb.rpc('galaxia_pecas_listar', { completo: true });
    return Array.isArray(r) ? r : [];
  }

  async function tudo() {
    const [p, s, i, g] = await Promise.all([projetos(), secoes(), indice(), registros()]);
    for (const a of s.avisos) log('fontes.aviso', { aviso: a });
    return { projetos: p, secoes: s.secoes, avisos: s.avisos, indice: i, registros: g, catalogo: catalogo(), contextos: contextos(p) };
  }

  return { projetos, secoes, catalogo, indice, registros, tudo };
}
