// Testes sem rede e sem modelo: o plano (o que falta e o que refazer), o brief por código e a leitura das saídas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { comparar, desejados, escalaDaSecao, idsDoCatalogo, proximaVersao, semelhanca, idNaFabrica } from '../src/plano.mjs';
import { comFarol, metaforaDe, sujeitoDaResposta, sujeitoPorCodigo } from '../src/brief.mjs';
import { normalizarSecoes } from '../src/fontes.mjs';
import { ultimoJson } from '../src/linha.mjs';

const PROJETOS = [
  { slug: 'k2con', name: 'K2CON', kind: 'client', status: 'active', summary: 'Consultoria de consórcios' },
  { slug: 'novo-cliente', name: 'Novo Cliente', kind: 'client', status: 'active', summary: 'Loja de bicicletas' },
  { slug: 'veluna', name: 'Veluna', kind: 'product', status: 'active', summary: '' },
  { slug: 'painel-a2a', name: 'Painel A2A', kind: 'internal', status: 'active', summary: 'sede' },
];
const CATALOGO = new Set(['planeta-k2con', 'estacao-veluna']);
const SECOES = [{ projeto: 'k2con', secao: 'parceiros', nome: 'Sistema de Parcerias', descricao: 'Portal de parceiros', caminhos: ['apps/parceiros'] }];

test('desejados: planeta para cliente sem peça, nada para quem já tem e para a sede, um corpo por seção', () => {
  const l = desejados(PROJETOS, SECOES, CATALOGO);
  assert.deepEqual(l.map((d) => d.corpo).sort(), ['pecas/planeta-novo-cliente', 'secoes/k2con--parceiros']);
  const s = l.find((d) => d.tipo === 'secao');
  assert.equal(s.projetoNome, 'K2CON');
  assert.equal(s.cliente, 'K2CON');
  assert.match(s.impressao, /^[0-9a-f]{16}$/);
});

test('comparar: criar o que não existe, pular o que está no índice sem registro, refazer só quando mudou bastante', () => {
  const [p, s] = desejados(PROJETOS, SECOES, CATALOGO).sort((a, b) => a.corpo.localeCompare(b.corpo));
  const indice = { corpos: { [p.corpo]: '2026-10-31a' } };
  const igual = { chave: s.corpo, estado: 'pronta', versao: 1, impressao: s.impressao, descritor: s, atualizado_em: new Date().toISOString() };
  let r = comparar([p, s], [igual], indice);
  assert.deepEqual([r.criar.length, r.deFora.length, r.prontos.length], [0, 1, 1]);

  const poucoMudou = { ...s, descricao: 'Portal de parceiros e indicações', impressao: 'outra' };
  r = comparar([poucoMudou], [igual], indice);
  assert.equal(r.refazer.length, 0);
  const muitoMudou = { ...s, nome: 'Financeiro', descricao: 'Boletos, cobrança e conciliação bancária', caminhos: ['apps/financeiro'], impressao: 'outra' };
  r = comparar([muitoMudou], [igual], indice);
  assert.equal(r.refazer.length, 1);
  assert.equal(r.refazer[0].versaoAnterior, 1);
});

test('comparar: gerando recente fica em andamento; erro volta para criar', () => {
  const [s] = desejados(PROJETOS, SECOES, CATALOGO).filter((d) => d.tipo === 'secao');
  const agora = Date.now();
  let r = comparar([s], [{ chave: s.corpo, estado: 'gerando', atualizado_em: new Date(agora - 60_000).toISOString() }], {}, { agora });
  assert.equal(r.emAndamento.length, 1);
  r = comparar([s], [{ chave: s.corpo, estado: 'erro', versao: 2, atualizado_em: new Date(agora).toISOString() }], {}, { agora });
  assert.equal(r.criar.length, 1);
});

test('semelhança, versão e ids', () => {
  assert.equal(semelhanca({ nome: 'a b c' }, { nome: 'abc def' }) <= 1, true);
  assert.equal(semelhanca({ nome: 'Sistema de Parcerias' }, { nome: 'sistema de parcerias' }), 1);
  assert.equal(proximaVersao(null, '2026-10-31'), '2026-10-31a');
  assert.equal(proximaVersao('2026-10-31a', '2026-10-31'), '2026-10-31b');
  assert.equal(proximaVersao('2026-10-30c', '2026-10-31'), '2026-10-31a');
  assert.equal(idNaFabrica('secoes/k2con--parceiros'), 'secoes__k2con--parceiros');
  assert.deepEqual([...idsDoCatalogo("  sol: {\n    id: 'sol',\n  'planeta-1': { id: 'planeta-1', ")], ['sol', 'planeta-1']);
});

test('brief por código: do dado real, com a escala e o farol da Sintetica; a metáfora por tipo só sem dado nenhum', () => {
  const [s] = desejados(PROJETOS, SECOES, CATALOGO).filter((d) => d.tipo === 'secao');
  assert.equal(s.escala, 'obra'); // sem arquivos na varredura de teste: nada construído ainda
  const real = sujeitoPorCodigo({ ...s, escala: 'cidade', leitura: 'Partners track referrals, sales and commissions; 4 partner types.' });
  assert.match(real, /^city: .*Sistema de Parcerias.*K2CON.*real data: Partners track referrals/);
  assert.match(real, /small beacon of the builder, Sintetica.*no letters\.$/);
  assert.doesNotMatch(real, /trade hub city/); // nada de modelo por tipo quando há dado
  const semDado = sujeitoPorCodigo({ tipo: 'secao', nome: 'X', projetoNome: 'P', tipoSecao: 'portal', escala: 'complexo' });
  assert.match(semDado, /gate complex/);
  assert.equal(comFarol(comFarol('a')), comFarol('a')); // o farol não se repete
  assert.doesNotMatch(sujeitoPorCodigo({ tipo: 'estacao', projetoNome: 'Veluna', descricao: 'Produto. [CONFIRMAR] descrição e estado.' }), /CONFIRMAR/);
  assert.equal(sujeitoDaResposta('blá' + String.fromCharCode(10) + 'SUBJECT: the orbital station of the partners portal, a hub with radial arms holding partner ships.'), 'the orbital station of the partners portal, a hub with radial arms holding partner ships.');
  assert.equal(sujeitoDaResposta('ok'), null);
});

test('escala pelo tamanho real: obra, região, cidade, complexo', () => {
  assert.equal(escalaDaSecao({ status: 'planned', arquivos: 0 }, 900), 'obra');
  assert.equal(escalaDaSecao({ status: 'active', arquivos: 900 }, 900), 'regiao');
  assert.equal(escalaDaSecao({ status: 'active', arquivos: 200 }, 900), 'cidade');
  assert.equal(escalaDaSecao({ status: 'active', arquivos: 40 }, 900), 'complexo');
});

test('seções em vários formatos e última linha JSON', () => {
  assert.deepEqual(normalizarSecoes({ k2con: [{ slug: 'lps', name: 'LPs', path: 'apps/lps' }] }),
    [{ projeto: 'k2con', secao: 'lps', nome: 'LPs', tipo: null, descricao: '', caminhos: ['apps/lps'], status: 'active', repoUrl: null, arquivos: 0, porque: '', atividade: 0 }]);
  assert.equal(normalizarSecoes({ secoes: [{ project: 'iocus', section: 'admin' }] })[0].secao, 'admin');
  assert.deepEqual(ultimoJson('log\n{"ok":true,"etapa":"vista"}\nfim\n{"ok":true,"etapa":"alfa"}\n'), { ok: true, etapa: 'alfa' });
});

test('seções no formato do cartão do banco (list_project_sections): projeto aninhado, repo_paths, arquivada fora', () => {
  const r = normalizarSecoes({ items: [
    { slug: 'parceiros', name: 'Sistema de Parcerias', kind: 'portal', summary: 'Portal dos parceiros', repo_paths: ['apps/parceiros'], project: { slug: 'k2con' }, status: 'active' },
    { slug: 'velho', name: 'Velho', kind: 'module', project: { slug: 'k2con' }, status: 'archived' },
  ] });
  assert.deepEqual(r, [{ projeto: 'k2con', secao: 'parceiros', nome: 'Sistema de Parcerias', tipo: 'portal', descricao: 'Portal dos parceiros', caminhos: ['apps/parceiros'], status: 'active', repoUrl: null, arquivos: 0, porque: '', atividade: 0 }]);
  const [d] = desejados(PROJETOS, r, CATALOGO).filter((x) => x.tipo === 'secao');
  assert.match(metaforaDe(d), /trade hub city/);
  assert.match(metaforaDe({ tipoSecao: 'portal', nome: 'Portal' }), /gate complex/);
});

import { lerRepositorio, nomeDoClone, pastaDoClone, pedidoDeLeitura, resumoDaLeitura } from '../src/cursor.mjs';
import { decidirOnde, medirMaquina } from '../src/capacidade.mjs';
import { arquivarFinalizados, produzir } from '../src/ciclo.mjs';

test('cursor: pede cursor-leitura na fila (nunca a API do Cursor), espera e devolve só o último bloco do resultado', async () => {
  const chamadas = [];
  let olhadas = 0;
  const sb = { rpc: async (fn, p) => {
    chamadas.push([fn, p]);
    if (fn === 'vps_pedido_criar') return { id: 'ped-1', estado: 'fila' };
    olhadas += 1;
    return olhadas < 2 ? { estado: 'rodando' } : { estado: 'feito', modelo: 'composer-2.5-fast (cursor-2)', saida: ['Exploring the folder.', '', 'A partner portal with many screens, v0.2.'].join(String.fromCharCode(10)) };
  } };
  const r = await lerRepositorio({ sb, pedido: 'leia', nome: 'Leitura: x', corpo: 'secoes/k2con--x', esperarS: 5, passoMs: 1, dormirImpl: async () => {} });
  assert.deepEqual(r, { ok: true, texto: 'A partner portal with many screens, v0.2.', conta: 'cursor-2', agente: 'ped-1', segundos: r.segundos });
  const criar = chamadas[0][1];
  assert.deepEqual([chamadas[0][0], criar.agente, criar.repo, criar.ref.tipo, criar.pedido_por], ['vps_pedido_criar', 'edwin', 'sintetica', 'cursor-leitura', 'maquina-viva']);
});

test('cursor: pedido que falha, erro, ou que não volta no prazo, devolve erro (o brief segue com o dado do banco)', async () => {
  assert.match((await lerRepositorio({ sb: { rpc: async () => { throw new Error('fila fora'); } }, pedido: 'p', nome: 'n', corpo: 'c' })).erro, /não consegui pedir.*fila fora/);
  const erro = { rpc: async (fn) => (fn === 'vps_pedido_criar' ? { id: 'x' } : { estado: 'erro', erro: 'limite' }) };
  assert.match((await lerRepositorio({ sb: erro, pedido: 'p', nome: 'n', corpo: 'c', passoMs: 1, dormirImpl: async () => {} })).erro, /terminou em erro: limite/);
  const preso = { rpc: async (fn) => (fn === 'vps_pedido_criar' ? { id: 'y' } : { estado: 'fila' }) };
  const r = await lerRepositorio({ sb: preso, pedido: 'p', nome: 'n', corpo: 'c', esperarS: 0.01, passoMs: 1, dormirImpl: async () => { await new Promise((ok) => setTimeout(ok, 20)); } });
  assert.match(r.erro, /não voltou em/);
});

test('cursor: clone da VPS pelo nome do repositório (como a varredura) e pedido com o caminho absoluto', () => {
  assert.equal(nomeDoClone('https://github.com/gabrielsilva-aureacustodia/AureaCustodiaMVP'), 'AureaCustodiaMVP');
  assert.equal(nomeDoClone('https://github.com/iocusapp/iocus.git/'), 'iocus');
  const reposDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-repos-'));
  fs.mkdirSync(path.join(reposDir, 'k2con', '.git'), { recursive: true });
  assert.equal(pastaDoClone({ reposDir, raiz: '/x' }, 'https://github.com/gabrielsilva-sintetica/k2con'), path.join(reposDir, 'k2con'));
  assert.equal(pastaDoClone({ reposDir, raiz: '/x' }, 'https://github.com/o/nao-clonado'), null);
  assert.equal(pastaDoClone({ reposDir, raiz: '/x' }, null), null);
  assert.match(pedidoDeLeitura({ tipo: 'secao', nome: 'Admin', projetoNome: 'IOCUS', caminhos: ['apps/admin'] }, '/r/iocus'), /\/r\/iocus\/apps\/admin.*Admin.*IOCUS/);
  assert.equal(resumoDaLeitura(['intro', '', 'x'.repeat(900)].join(String.fromCharCode(10))).length, 700);
});

test('capacidade: VPS com folga gera aqui; sem folga e com Colab livre aponta o Colab; sem nada adia', () => {
  const cfg = { cargaAdiar: 1.5, memoriaAdiar: 85 };
  assert.equal(decidirOnde({ host: 'v', cargaPorNucleo: 0.4, memoriaPct: 40 }, null, cfg).destino, 'vps');
  const lotada = { host: 'v', cargaPorNucleo: 4.49, memoriaPct: 40 };
  assert.equal(decidirOnde(lotada, { vms: [{ kind: 'colab', slug: 'colab-t4', status: 'idle' }] }, cfg).destino, 'colab:colab-t4');
  assert.equal(decidirOnde(lotada, { vms: [] }, cfg).destino, 'adiar');
  const m = medirMaquina({ cpus: () => [1, 2], loadavg: () => [9, 3, 1], freemem: () => 1, totalmem: () => 4, hostname: () => 'h' }, () => 'MemTotal: 1000 kB\nMemAvailable: 250 kB');
  assert.deepEqual(m, { host: 'h', cargaPorNucleo: 1.5, memoriaPct: 75 });
});

test('arquivar: chama a função do banco com as horas; falha do banco não derruba o ciclo', async () => {
  const chamadas = [];
  const sb = { rpc: async (fn, p) => { chamadas.push([fn, p]); return { simulado: p.simular, total: 2, arquivados: [{ slug: 'a' }, { slug: 'b' }] }; } };
  const r = await arquivarFinalizados({ arquivarHoras: 12 }, sb, () => {}, { simular: true });
  assert.equal(r.total, 2);
  assert.deepEqual(chamadas[0], ['frota_arquivar_finalizados', { horas: 12, simular: true }]);
  assert.equal(await arquivarFinalizados({ arquivarHoras: 12 }, { rpc: async () => { throw new Error('x'); } }, () => {}), null);
});

test('produzir: lê o repositório pelo Cursor, escreve o brief com a leitura, fábrica, pirâmide e registro (tudo simulado)', async () => {
  const gravados = [];
  const eventos = [];
  const sb = { rpc: async (fn, p) => { gravados.push([fn, p]); return {}; } };
  const frota = { execucao: () => ({ comecar: async () => eventos.push('começo'), progresso: async (t) => eventos.push(t), fim: async (t) => eventos.push(t), erro: async (t) => eventos.push(`ERRO ${t}`) }) };
  const sujeitos = [];
  const linha = {
    fabricar: async (d, sujeito) => { sujeitos.push(sujeito); return { ok: true, arquivo: '/x/final-alfa.png', gerador: 'gpt', ampliador: 'real-esrgan-x4plus', pedidoVista: null }; },
    publicar: async () => ({ ok: true, manifesto: { versao: '2026-10-31a', zMax: 3, niveis: { 0: 'inteiro' } } }),
  };
  const reposDir = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-repos-'));
  fs.mkdirSync(path.join(reposDir, 'k2con', '.git'), { recursive: true });
  const cfg = { leituraCursor: true, leituraEsperaS: 10, reposDir, raiz: reposDir, slug: 'maquina-viva', brief: 'codigo', supabaseUrl: 'https://s', bucket: 'galaxia-lod' };
  const [d] = desejados(PROJETOS, SECOES, CATALOGO).filter((x) => x.tipo === 'secao');
  d.repoUrl = 'https://github.com/gabrielsilva-sintetica/k2con';
  const ler = async () => ({ ok: true, texto: 'A partner portal with many small partner offices around one big plaza.', conta: 'cursor-2', agente: 'ped-1' });
  const r = await produzir(cfg, { sb, linha, frota, log: () => {} }, d, { ler, indice: { corpos: {} } });
  assert.equal(r.ok, true);
  assert.match(sujeitos[0], /partner portal with many small partner offices/);
  const final = gravados.filter(([fn]) => fn === 'galaxia_peca_gravar').at(-1)[1];
  assert.equal(final.estado, 'pronta');
  assert.match(final.descritor.leituraPor, /cursor-cli:cursor-2:ped-1/);
  assert.ok(eventos.some((e) => /Repositório lido pelo Cursor \(CLI, cursor-2\)/.test(e)));
});

import { hash as hashDaMaquina, texturaDoProjeto, lerTexturas, arquivoDaTextura } from '../src/textura.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

test('textura: o hash é o mesmo do galaxia.ts (extraído do código real) e a escolha segue a da galáxia', () => {
  const raiz = fileURLToPath(new URL('../../..', import.meta.url));
  const fonte = fs.readFileSync(`${raiz}/apps/painel/features/agentes/frota/galaxia.ts`, 'utf8');
  const corpo = fonte.match(/export function hash\(t: string\): number \{([\s\S]*?)\n\}/)[1];
  const dagalaxia = new Function('t', corpo);
  for (const s of ['superficie:teste', 'superficie:novo-cliente', 'superficie:k2con', 'superficie:x']) assert.equal(hashDaMaquina(s), dagalaxia(s));
  const tex = lerTexturas(raiz);
  assert.ok(tex.proprias.includes('k2con') && tex.proprias.includes('iocus'));
  assert.equal(texturaDoProjeto('k2con', tex), 'k2con');
  const n = texturaDoProjeto('cliente-que-nao-existe', tex);
  assert.match(n, /^[1-9]$/);
  assert.ok(fs.existsSync(`${raiz}/${arquivoDaTextura(n)}`), 'a textura genérica escolhida existe no painel');
});

import { ampliarNoColab, PEDIDO_AO_COLAB } from '../src/colab.mjs';
import os from 'node:os';
import path from 'node:path';

test('colab: sobe a vista ao Drive, pede ao colab-vm e devolve a ampliada quando ela aparece na saída', async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-colab-'));
  const vista = path.join(pasta, 'vista.png');
  fs.writeFileSync(vista, 'png-da-vista');
  const cfg = { pasta, raiz: pasta, python: 'py', driveEnv: {}, colabAgente: 'colab-vm', colabEsperaMin: 1, colabPassoS: 1, slug: 'maquina-viva' };
  const pedidos = [];
  const sb = { rpc: async (fn, p) => { pedidos.push([fn, p]); return {}; } };
  const comandos = [];
  let rodadas = 0;
  const executar = async (cmd, args) => {
    comandos.push(path.basename(args[2]));
    if (path.basename(args[2]) === 'drive_baixar.py') {
      rodadas += 1;
      if (rodadas >= 2) fs.writeFileSync(path.join(args[4], 'secoes__x.png'), 'png-ampliada'); // a saída só aparece na segunda olhada
    }
    return { ok: true, out: '', err: '' };
  };
  const destino = path.join(pasta, 'ampliada.png');
  const r = await ampliarNoColab({ cfg, sb, id: 'secoes__x', vista, destino, executar, dormirImpl: async () => {} });
  assert.equal(r.ok, true);
  assert.equal(fs.readFileSync(destino, 'utf8'), 'png-ampliada');
  assert.deepEqual(comandos, ['drive_subir.py', 'drive_baixar.py', 'drive_baixar.py']);
  assert.equal(pedidos[0][0], 'talk_to_agent');
  assert.deepEqual([pedidos[0][1].agent, pedidos[0][1].intent, pedidos[0][1].text], ['colab-vm', 'machine_job', PEDIDO_AO_COLAB]);
});

test('colab: falha do Drive, do pedido ou falta de resposta no prazo devolve erro (a fábrica amplia na CPU)', async () => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'mv-colab-'));
  const vista = path.join(pasta, 'v.png');
  fs.writeFileSync(vista, 'x');
  const base = { pasta, raiz: pasta, python: 'py', driveEnv: {}, colabAgente: 'colab-vm', colabEsperaMin: 0.0001, colabPassoS: 1, slug: 'mv' };
  const ok = async () => ({ ok: true, out: '', err: '' });
  assert.match((await ampliarNoColab({ cfg: base, sb: { rpc: async () => ({}) }, id: 'a', vista, destino: path.join(pasta, 'o.png'), executar: async () => ({ ok: false, out: '', err: 'sem credencial' }) })).erro, /Drive \(subir\).*sem credencial/);
  assert.match((await ampliarNoColab({ cfg: base, sb: { rpc: async () => { throw new Error('agente_nao_encontrado'); } }, id: 'a', vista, destino: path.join(pasta, 'o.png'), executar: ok })).erro, /pedido ao colab-vm.*agente_nao_encontrado/);
  const r = await ampliarNoColab({ cfg: base, sb: { rpc: async () => ({}) }, id: 'a', vista, destino: path.join(pasta, 'o.png'), executar: ok, dormirImpl: async () => { await new Promise((r2) => setTimeout(r2, 20)); } });
  assert.equal(r.ok, false);
  assert.match(r.erro, /não devolveu a\.png/);
});
