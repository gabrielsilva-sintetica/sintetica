// Um ciclo da máquina viva: percebe → compara → para cada corpo que falta (ou mudou bastante): brief pelo dado real →
// fábrica de peças → pirâmide publicada → registro no Supabase. Cada ciclo e cada peça entram na frota como execução.
import fs from 'node:fs';
import path from 'node:path';
import { comparar, desejados, proximaVersao } from './plano.mjs';
import { comFarol, promptDoBrief, sujeitoDaResposta, sujeitoPorCodigo } from './brief.mjs';
import { lerRepositorio, pastaDoClone, pedidoDeLeitura } from './cursor.mjs';
import { decidirOnde, medirMaquina } from './capacidade.mjs';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/** Brief pela fila da VPS (Distilla, tipo plano); sem resposta no prazo, o de código. */
export async function escreverSujeito(cfg, sb, d, { log = () => {}, viaFila = cfg.brief === 'fila' } = {}) {
  const base = sujeitoPorCodigo(d);
  if (!viaFila) return { sujeito: base, via: 'codigo', pedido: null };
  let pedido = null;
  try {
    pedido = (await sb.rpc('vps_pedido_criar', {
      agente: 'distilla', titulo: `Máquina viva: brief de ${d.corpo}`, prompt: promptDoBrief(d, base), repo: 'sintetica',
      pedido_por: cfg.slug, ref: { tipo: 'plano', frente: 'gvi-maquina-viva', corpo: d.corpo },
    })).id;
    const fim = Date.now() + cfg.esperaPedidoMin * 60_000;
    while (Date.now() < fim) {
      const p = await sb.rpc('vps_pedido_ver', { id: pedido });
      if (p?.estado === 'feito') {
        const s = sujeitoDaResposta(p.saida);
        if (s) return { sujeito: comFarol(s), via: 'fila', pedido };
        break;
      }
      if (['erro', 'cancelado'].includes(p?.estado)) break;
      await dormir(15_000);
    }
  } catch (e) {
    log('brief.fila.falhou', { corpo: d.corpo, erro: e.message });
  }
  return { sujeito: base, via: 'codigo', pedido };
}

const registrosPorChave = (lista) => new Map((lista || []).map((r) => [r.chave, r]));

/** Arquiva chats e bots finalizados (aposenta, não apaga): o que acabou fica só nos logs de execução (pedido do Gabriel, 31/10). */
export async function arquivarFinalizados(cfg, sb, log = () => {}, { simular = false } = {}) {
  try {
    const r = await sb.rpc('frota_arquivar_finalizados', { horas: cfg.arquivarHoras, simular });
    log('frota.arquivar', { simulado: r.simulado, total: r.total, slugs: (r.arquivados || []).map((a) => a.slug) });
    return r;
  } catch (e) {
    log('frota.arquivar.falhou', { erro: e.message });
    return null;
  }
}

/** Corpos que a própria fábrica já tem na fila dela (as 19 seções da frente 4): a máquina não duplica. */
export function corposDaFabrica(cfg) {
  try {
    const f = JSON.parse(fs.readFileSync(path.join(cfg.raiz, 'assets-src/galaxia/pecas-gvi.json'), 'utf8'));
    return new Set((f.pecas || []).map((p) => p.corpo).filter(Boolean));
  } catch { return new Set(); }
}

function gravarEstado(cfg, estado) {
  fs.mkdirSync(cfg.pasta, { recursive: true });
  fs.writeFileSync(path.join(cfg.pasta, 'estado.json'), JSON.stringify(estado, null, 1));
}

export function lerEstado(cfg) {
  try { return JSON.parse(fs.readFileSync(path.join(cfg.pasta, 'estado.json'), 'utf8')); } catch { return null; }
}

/** Produz um corpo de ponta a ponta. Devolve o registro gravado. */
export async function produzir(cfg, { sb, linha, frota, log }, d, opcoes = {}) {
  const ex = frota.execucao({ projeto: d.projeto, resumo: `Máquina viva criando ${d.corpo} (${d.nome})`, dados: { corpo: d.corpo, ...(d.secao ? { section: d.secao } : {}) } });
  await ex.comecar();
  const versaoReg = (d.versaoAnterior || 0) + 1;
  const descritor = { nome: d.nome, tipoSecao: d.tipoSecao, descricao: d.descricao, projetoNome: d.projetoNome, projetoResumo: d.projetoResumo, caminhos: d.caminhos };
  const base = { chave: d.corpo, tipo: d.tipo, projeto: d.projeto, secao: d.secao, nome: d.nome, descricao: d.descricao, versao: versaoReg, impressao: d.impressao, descritor };
  await sb.rpc('galaxia_peca_gravar', { ...base, estado: 'gerando', erro: null });
  const pedidos = [];
  try {
    // repositório pelo Cursor, só pela CLI via fila (regra do Gabriel): o que a seção faz de verdade entra no brief; falhou, o brief segue com o dado do banco
    if (!d.leitura && d.repoUrl && cfg.leituraCursor && !opcoes.semLeitura) {
      const pasta = pastaDoClone(cfg, d.repoUrl);
      const l = pasta
        ? await (opcoes.ler || lerRepositorio)({ sb, nome: `Leitura: ${d.corpo}`, corpo: d.corpo, pedido: pedidoDeLeitura(d, pasta), pedidoPor: cfg.slug, esperarS: cfg.leituraEsperaS })
        : { ok: false, erro: `sem clone de ${d.repoUrl} na VPS (a varredura das seções clona)` };
      log('cursor.leitura', { corpo: d.corpo, ok: l.ok, conta: l.conta || null, segundos: l.segundos || null, erro: l.erro || null });
      if (l.ok) {
        d.leitura = l.texto;
        descritor.leitura = d.leitura;
        descritor.leituraPor = `cursor-cli:${l.conta}:${l.agente}`;
        await ex.progresso(`Repositório lido pelo Cursor (CLI, ${l.conta}) para ${d.corpo}`, { etapa: 'leitura' });
      }
    }
    const b = await escreverSujeito(cfg, sb, d, { log, viaFila: opcoes.viaFila ?? cfg.brief === 'fila' });
    if (b.pedido) pedidos.push(b.pedido);
    await ex.progresso(`Brief PromptLens (${b.via}) de ${d.corpo}`, { etapa: 'brief' });
    await sb.rpc('galaxia_peca_gravar', { ...base, descritor, estado: 'gerando', brief: b.sujeito, pedidos });

    const f = await linha.fabricar(d, b.sujeito, { vistaPronta: opcoes.vistaPronta, detalhe: opcoes.detalhe });
    if (!f.ok) throw new Error(f.erro);
    if (f.pedidoVista) pedidos.push(f.pedidoVista);
    await ex.progresso(`Fábrica: ${d.corpo} gerado (${f.gerador}) e ampliado (${f.ampliador})`, { etapa: 'fabrica' });

    const versao = proximaVersao((await lerIndice(cfg, opcoes)).corpos?.[d.corpo]);
    const porque = `Máquina viva: ${d.tipo} ${d.nome} do projeto ${d.projetoNome}, pelo dado real (${d.impressao})`;
    const p = await linha.publicar(d, f.arquivo, versao, porque);
    if (!p.ok) throw new Error(p.erro);
    const m = p.manifesto;
    const reg = await sb.rpc('galaxia_peca_gravar', {
      ...base, estado: 'pronta', brief: b.sujeito, gerado_por: f.gerador, ampliado_por: f.ampliador, pedidos, erro: null,
      imagem: `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.bucket}/${d.corpo}/${m.versao}/0/0-0.webp`,
      niveis: { versao: m.versao, zMax: m.zMax, niveis: m.niveis, manifesto: `${cfg.supabaseUrl}/storage/v1/object/public/${cfg.bucket}/${d.corpo}/manifesto.json` },
    });
    await ex.fim(`Corpo ${d.corpo} publicado (v${m.versao}, z0..${m.zMax}): a galáxia já lê`, { etapa: 'publicado', versao: m.versao });
    return { ok: true, registro: reg, manifesto: m };
  } catch (e) {
    log('peca.erro', { corpo: d.corpo, erro: e.message });
    await sb.rpc('galaxia_peca_gravar', { ...base, estado: 'erro', erro: String(e.message).slice(0, 2000), pedidos });
    await ex.erro(`Falhou ${d.corpo}: ${e.message}`.slice(0, 280));
    return { ok: false, erro: e.message };
  }
}

// o índice é lido de novo na hora de publicar (outra frente pode ter publicado no meio)
async function lerIndice(cfg, opcoes) {
  if (opcoes.indice) return opcoes.indice;
  const r = await fetch(`${cfg.supabaseUrl}/storage/v1/object/public/${cfg.bucket}/indice.json?t=${Date.now()}`).catch(() => null);
  return r?.ok ? r.json() : { corpos: {} };
}

/** Um ciclo inteiro. `seco`: só percebe e compara (nada gerado, nada gravado). */
export async function ciclo(cfg, deps, { seco = false, so = null } = {}) {
  const { fontes, frota, log } = deps;
  const inicio = Date.now();
  const f = await fontes.tudo();
  const lista = desejados(f.projetos, f.secoes, f.catalogo, f.contextos);
  const cmp = comparar(lista, f.registros, f.indice, { refazerAbaixoDe: cfg.refazerAbaixoDe });
  // primeiro onde há agente trabalhando e mais commits no mês (a seção mais viva aparece antes)
  const daFabrica = corposDaFabrica(cfg);
  const fila = [...cmp.criar, ...cmp.refazer].filter((d) => !daFabrica.has(d.corpo)).filter((d) => !so || d.corpo === so).sort((a, b) => (b.atividade || 0) - (a.atividade || 0));
  const semFamilia = fila.filter((d) => !cfg.familias.includes(d.familia));
  const aFazer = fila.filter((d) => cfg.familias.includes(d.familia)).slice(0, cfg.porCiclo);
  const resumo = {
    projetos: f.projetos.length, secoes: f.secoes.length, desejados: lista.length, criar: cmp.criar.map((d) => d.corpo),
    refazer: cmp.refazer.map((d) => `${d.corpo} (${d.semelhanca})`), prontos: cmp.prontos.length, emAndamento: cmp.emAndamento.map((d) => d.corpo),
    deFora: cmp.deFora.map((d) => d.corpo), semFamilia: semFamilia.map((d) => `${d.corpo} (${d.familia})`), agora: aFazer.map((d) => d.corpo), avisos: f.avisos,
  };
  log('ciclo.plano', resumo);
  if (seco) return { seco: true, ...resumo };
  // sem a linha no checkout (fábrica ou pirâmide ainda fora da main), o ciclo só percebe: nada é marcado como erro
  const semLinha = [cfg.fabrica, cfg.piramide].filter((a) => !fs.existsSync(a));
  if (semLinha.length) {
    const estado = { ultimoCiclo: new Date().toISOString(), duracaoS: 0, feitos: [], esperandoLinha: semLinha, ...resumo };
    log('ciclo.esperando-linha', { faltam: semLinha });
    gravarEstado(cfg, estado);
    return estado;
  }

  // folga da VPS (mesma decisão do Spider): sem folga, adia o que é pesado e tenta no próximo ciclo
  let onde = { destino: 'vps', motivo: 'sem corpo a gerar' };
  if (aFazer.length) {
    const compute = await deps.sb.rpc('list_compute', { kind: 'vms' }).catch(() => null);
    onde = decidirOnde((deps.medir || medirMaquina)(), compute, cfg);
    log('ciclo.capacidade', onde);
  }
  const aGerar = onde.destino === 'vps' ? aFazer : [];
  // nada a gerar (ou adiado por falta de folga): só estado e arquivamento; execução vazia na frota seria evento sem trabalho
  if (!aGerar.length) {
    const arquivados = cfg.arquivar ? await arquivarFinalizados(cfg, deps.sb, log) : null;
    const estado = { ultimoCiclo: new Date().toISOString(), duracaoS: Math.round((Date.now() - inicio) / 1000), feitos: [], onde, arquivados: arquivados?.total ?? null, ...resumo };
    gravarEstado(cfg, estado);
    return estado;
  }
  await frota.registrarAgente('busy').catch((e) => log('frota.agente.falhou', { erro: e.message }));
  const ex = frota.execucao({ resumo: `Ciclo da máquina viva: ${aGerar.length} corpo(s) agora, ${fila.length} na fila`, dados: { etapa: 'ciclo' } });
  await ex.comecar();
  const feitos = [];
  for (const d of aGerar) {
    const antes = registrosPorChave(f.registros).get(d.corpo)?.descritor;
    if (antes?.leitura && !d.versaoAnterior) d.leitura = antes.leitura; // leitura já feita numa tentativa anterior: não relê o repositório
    const r = await produzir(cfg, deps, d);
    feitos.push({ corpo: d.corpo, ok: r.ok, erro: r.erro || null });
  }
  const erros = feitos.filter((x) => !x.ok).length;
  const texto = `Ciclo: ${feitos.length - erros} publicado(s), ${erros} erro(s), ${Math.max(0, fila.length - aGerar.length)} para o próximo; ${cmp.prontos.length} pronto(s)`;
  await (erros && !feitos.some((x) => x.ok) ? ex.erro(texto) : ex.fim(texto));
  await frota.registrarAgente('idle').catch(() => {});
  const arquivados = cfg.arquivar ? await arquivarFinalizados(cfg, deps.sb, log) : null;
  const estado = { ultimoCiclo: new Date().toISOString(), duracaoS: Math.round((Date.now() - inicio) / 1000), feitos, onde, arquivados: arquivados?.total ?? null, ...resumo };
  gravarEstado(cfg, estado);
  return estado;
}
