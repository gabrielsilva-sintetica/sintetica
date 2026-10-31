#!/usr/bin/env node
// Máquina viva da galáxia (GVI, frente 5): ver services/maquina-viva/README.md.
import fs from 'node:fs';
import path from 'node:path';
import { carregarConfig, faltas } from '../src/config.mjs';
import { criarSupabase } from '../src/supabase.mjs';
import { criarFontes } from '../src/fontes.mjs';
import { criarFrota } from '../src/frota.mjs';
import { criarLinha } from '../src/linha.mjs';
import { arquivarFinalizados, ciclo, lerEstado, produzir } from '../src/ciclo.mjs';
import { desejados, impressao } from '../src/plano.mjs';

const [cmd = 'ajuda', ...args] = process.argv.slice(2);
const tem = (f) => args.includes(f);
const valor = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const log = (evento, dados = {}) => console.log(JSON.stringify({ em: new Date().toISOString(), evento, ...dados }));

const cfg = carregarConfig();
const sb = criarSupabase(cfg);
const seco = tem('--seco');
const deps = { sb, log, fontes: criarFontes(cfg, sb, { log }), frota: criarFrota(cfg, sb, { seco, log }), linha: criarLinha(cfg, { log, sb }) };

/** Caminhos de tudo o que um manifesto publicou (ladrilhos e o próprio manifesto), para apagar o teste. */
function arquivosDoManifesto(m) {
  const lista = [`${m.corpo}/manifesto.json`];
  for (const [z, v] of Object.entries(m.niveis)) {
    const n = 2 ** Number(z);
    const nomes = v === 'inteiro' ? Array.from({ length: n * n }, (_, i) => `${Math.floor(i / n)}-${i % n}`) : v;
    for (const xy of nomes) lista.push(`${m.corpo}/${m.versao}/${z}/${xy}.webp`);
  }
  return lista;
}

async function tirarDoIndice(corpo) {
  const r = await fetch(sb.publico(`indice.json?t=${Date.now()}`));
  if (!r.ok) return;
  const indice = await r.json();
  delete indice.corpos[corpo];
  indice.atualizado = new Date().toISOString();
  await sb.subir('indice.json', Buffer.from(JSON.stringify(indice)), 'application/json', 'max-age=60');
}

/**
 * Teste sem modelo (processo/05, L7): uma seção de teste passa pela linha inteira com a vista pronta (uma peça do
 * repositório no lugar do gerador), brief por código e sem detalhe por IA; confere que os ladrilhos estão no ar e
 * apaga tudo o que criou (bucket, índice, registro, fila da fábrica).
 */
async function testeSemModelo() {
  const vista = valor('--vista') || path.join(cfg.raiz, 'apps/painel/public/painel/galaxia/estacao.webp');
  const d0 = { projeto: 'painel-a2a', secao: 'teste-maquina-viva', nome: 'Teste da máquina viva', descricao: 'Seção de teste do fluxo sem modelo (L7): cria e apaga os próprios dados.', caminhos: ['services/maquina-viva'] };
  const [d] = desejados([{ slug: 'painel-a2a', name: 'Painel A2A', kind: 'internal', summary: 'Painel de controle multiagente da Sintetica' }], [d0], new Set());
  d.impressao = impressao(d);
  log('teste.inicio', { corpo: d.corpo, vista });
  const r = await produzir(cfg, deps, d, { vistaPronta: vista, detalhe: 'nenhum', viaFila: false });
  let conferido = false;
  if (r.ok) {
    const urls = [sb.publico(`${d.corpo}/manifesto.json`), sb.publico(`${d.corpo}/${r.manifesto.versao}/0/0-0.webp`)];
    const estados = await Promise.all(urls.map((u) => fetch(u).then((x) => x.status)));
    const indice = await (await fetch(sb.publico(`indice.json?t=${Date.now()}`))).json();
    conferido = estados.every((s) => s === 200) && indice.corpos?.[d.corpo] === r.manifesto.versao;
    log('teste.conferido', { urls, estados, noIndice: indice.corpos?.[d.corpo] || null, zMax: r.manifesto.zMax });
  }
  if (!tem('--manter')) {
    if (r.manifesto) {
      const n = await sb.apagar(arquivosDoManifesto(r.manifesto));
      await tirarDoIndice(d.corpo);
      log('teste.limpeza', { apagados: n });
    }
    await sb.rpc('galaxia_peca_apagar', { chave: d.corpo });
    deps.linha.esquecer(d.corpo);
  }
  log('teste.fim', { ok: r.ok && conferido, erro: r.erro || null });
  process.exitCode = r.ok && conferido ? 0 : 1;
}

async function principal() {
  if (cmd === 'ajuda') {
    console.log(`maquina-viva <comando>
  ciclo [--seco] [--so <corpo>]   um ciclo: percebe, compara, gera e publica o que falta (--seco: só o plano)
  plano                            o mesmo que ciclo --seco
  limpar [--seco] [--horas N]      arquiva chats e bots finalizados (aposenta, não apaga; o que acabou fica nos logs de execução)
  teste-sem-modelo [--manter] [--vista <img>]   fluxo inteiro sem IA (L7), cria e apaga os próprios dados
  status                           último ciclo (estado.json) e configuração em uso`);
    return;
  }
  const f = faltas(cfg);
  if (f.length) throw new Error(`faltam variáveis: ${f.join(', ')}`);
  if (cmd === 'status') {
    const { supabaseChave, githubToken, ...visivel } = cfg;
    console.log(JSON.stringify({ estado: lerEstado(cfg), config: visivel, fabrica: fs.existsSync(cfg.fabrica), piramide: fs.existsSync(cfg.piramide) }, null, 1));
    return;
  }
  if (cmd === 'plano' || (cmd === 'ciclo' && seco)) return void (await ciclo(cfg, deps, { seco: true, so: valor('--so') }));
  if (cmd === 'ciclo') return void (await ciclo(cfg, deps, { so: valor('--so') }));
  if (cmd === 'limpar') {
    const r = await arquivarFinalizados({ ...cfg, arquivarHoras: Number(valor('--horas')) || cfg.arquivarHoras }, sb, log, { simular: seco });
    console.log(JSON.stringify({ simulado: seco, total: r?.total ?? null, arquivados: (r?.arquivados || []).map((a) => `${a.slug} (${a.status}, parado desde ${String(a.parado_desde).slice(0, 16)})`) }, null, 1));
    return;
  }
  if (cmd === 'teste-sem-modelo') return testeSemModelo();
  throw new Error(`comando desconhecido: ${cmd}`);
}

principal().catch((e) => { log('falhou', { erro: e.message }); process.exitCode = 1; });
