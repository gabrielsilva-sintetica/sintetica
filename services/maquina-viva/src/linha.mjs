// A linha de produção de um corpo, encadeando o que as outras frentes entregam:
//   fábrica de peças (scripts/pecas/fabrica.py: vista no gerador, Real-ESRGAN, detalhe por recorte, mescla, alfa)
//   → pirâmide do contrato (scripts/pecas/piramide.py: cortar, publicar no bucket galaxia-lod e no índice).
// Tudo por subprocesso; cada comando imprime uma linha JSON (fábrica) ou texto (pirâmide), que vai para o log.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { idNaFabrica } from './plano.mjs';
import { arquivoDaTextura, lerTexturas, texturaDoProjeto } from './textura.mjs';
import { ampliarNoColab } from './colab.mjs';

export function rodar(cmd, args, { env = {}, timeoutMin = 60, cwd } = {}) {
  return new Promise((resolve) => {
    const filho = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const relogio = setTimeout(() => filho.kill('SIGTERM'), timeoutMin * 60_000);
    filho.stdout.on('data', (d) => { out += d; });
    filho.stderr.on('data', (d) => { err += d; });
    filho.on('error', (e) => { clearTimeout(relogio); resolve({ ok: false, codigo: -1, out, err: e.message }); });
    filho.on('close', (codigo) => { clearTimeout(relogio); resolve({ ok: codigo === 0, codigo, out, err }); });
  });
}

/** Última linha JSON de uma saída (a fábrica imprime uma por etapa). */
export function ultimoJson(texto) {
  for (const linha of String(texto).trim().split('\n').reverse()) {
    try { return JSON.parse(linha); } catch { /* linha de log */ }
  }
  return null;
}

export function criarLinha(cfg, { log = () => {}, sb = null, ampliar = ampliarNoColab } = {}) {
  const envFabrica = { FABRICA_FILA: cfg.fabricaFila, FABRICA_PASTA: cfg.fabricaPasta, PYTHONIOENCODING: 'utf-8' };
  const py = (script, args, timeoutMin) => rodar(cfg.python, ['-X', 'utf8', script, ...args], { env: envFabrica, timeoutMin, cwd: cfg.raiz });

  function garantirFila() {
    if (!fs.existsSync(cfg.fabricaFila)) {
      fs.mkdirSync(path.dirname(cfg.fabricaFila), { recursive: true });
      fs.writeFileSync(cfg.fabricaFila, JSON.stringify({ pecas: [] }, null, 1));
    }
  }

  /** Tira a peça da fila própria da fábrica e a pasta de trabalho (para refazer do zero ou limpar o teste). */
  function esquecer(corpo) {
    const id = idNaFabrica(corpo);
    garantirFila();
    const fila = JSON.parse(fs.readFileSync(cfg.fabricaFila, 'utf8'));
    fila.pecas = fila.pecas.filter((p) => p.id !== id);
    fs.writeFileSync(cfg.fabricaFila, JSON.stringify(fila, null, 1));
    fs.rmSync(path.join(cfg.fabricaPasta, id), { recursive: true, force: true });
  }

  /**
   * Gera a imagem final (4096 com alfa) de um corpo. `vistaPronta` (caminho) pula o gerador: é o teste sem modelo (L7)
   * e também o caminho de um Worker do navegador que já entregou a vista.
   */
  async function fabricar(d, sujeito, { vistaPronta = null, detalhe = cfg.detalhe } = {}) {
    if (!fs.existsSync(cfg.fabrica)) return { ok: false, erro: `falta a fábrica de peças em ${cfg.fabrica}` };
    const id = idNaFabrica(d.corpo);
    esquecer(d.corpo);
    // família terreno (seção no chão): o recorte da textura do cliente vai por img2img; a fábrica acha pelo projeto
    // o recorte sai da MESMA textura que a galáxia desenha no planeta (a do projeto ou a genérica escolhida pelo hash dele)
    const terreno = d.familia === 'terreno'
      ? ['--corpo', d.corpo, '--escala', d.escala || 'regiao', '--recorte', arquivoDaTextura(texturaDoProjeto(d.projeto, lerTexturas(cfg.raiz)))]
      : [];
    const novo = await py(cfg.fabrica, ['novo', '--id', id, '--elemento', d.tipo, '--familia', d.familia, '--sujeito', sujeito, ...terreno,
      '--projeto', d.projeto, ...(d.cliente ? ['--cliente', d.cliente] : []), '--porque', `máquina viva: ${d.corpo} (dado real do projeto)`,
      '--pedido-por', cfg.slug], 5);
    log('fabrica.novo', { id, ok: novo.ok, json: ultimoJson(novo.out), err: novo.err.slice(-400) });
    if (!novo.ok) return { ok: false, erro: `fábrica novo: ${(novo.err || novo.out).trim().slice(-400)}` };
    if (vistaPronta) {
      const v = await py(cfg.fabrica, ['vista', id, '--arquivo', vistaPronta], 10);
      if (!v.ok) return { ok: false, erro: `fábrica vista: ${(v.err || v.out).trim().slice(-400)}` };
    }
    // ampliação no Colab (T4, segundos por peça) em vez de na CPU da VPS: a vista sai primeiro, o Colab devolve ampliada.png e a
    // fábrica pula a etapa; sem resposta no prazo, a própria fábrica amplia na CPU como sempre
    if (cfg.colab && sb && !vistaPronta) {
      const v = await py(cfg.fabrica, ['vista', id, '--gerador', 'gpt'], cfg.fabricaTimeoutMin);
      if (!v.ok) return { ok: false, erro: `fábrica vista: ${(v.err || v.out).trim().slice(-400)}` };
      const pastaDaPeca = path.join(cfg.fabricaPasta, id);
      const c = await ampliar({ cfg, sb, id, vista: path.join(pastaDaPeca, 'vista.png'), destino: path.join(pastaDaPeca, 'ampliada.png'), log });
      log('colab.ampliacao', { id, ok: c.ok, segundos: c.segundos || null, erro: c.erro || null });
      if (c.ok) {
        const fila = JSON.parse(fs.readFileSync(cfg.fabricaFila, 'utf8'));
        for (const p of fila.pecas) if (p.id === id) { p.ampliada = { lado: 4096, via: 'real-esrgan-x4plus-colab' }; p.estado = 'ampliada'; }
        fs.writeFileSync(cfg.fabricaFila, JSON.stringify(fila, null, 1));
      }
    }
    const tudo = await py(cfg.fabrica, ['tudo', id, '--ate', 'alfa', '--gerador', 'gpt', '--gerador-detalhe', detalhe], cfg.fabricaTimeoutMin);
    log('fabrica.tudo', { id, ok: tudo.ok, saida: tudo.out.trim().split('\n').slice(-12), err: tudo.err.slice(-600) });
    const final = path.join(cfg.fabricaPasta, id, 'final-alfa.png');
    if (!tudo.ok || !fs.existsSync(final)) return { ok: false, erro: `fábrica tudo: ${(tudo.err || tudo.out).trim().slice(-500) || 'sem final-alfa.png'}` };
    const fila = JSON.parse(fs.readFileSync(cfg.fabricaFila, 'utf8')).pecas.find((p) => p.id === id) || {};
    return { ok: true, arquivo: final, pasta: path.join(cfg.fabricaPasta, id), gerador: fila.vista?.gerador || (vistaPronta ? 'pronta' : 'gpt'),
      ampliador: fila.ampliada?.via || null, pedidoVista: fila.pedido_vista || null };
  }

  /** Corta na pirâmide do contrato e publica (ladrilhos → manifesto → índice). */
  async function publicar(d, arquivo, versao, porque) {
    if (!fs.existsSync(cfg.piramide)) return { ok: false, erro: `falta o cortador da pirâmide em ${cfg.piramide}` };
    const saida = path.join(cfg.pasta, 'piramides', d.corpo.replace('/', '__'));
    fs.rmSync(saida, { recursive: true, force: true });
    const c = await py(cfg.piramide, ['cortar', arquivo, '--corpo', d.corpo, '--saida', saida, '--versao', versao, '--porque', porque], 20);
    log('piramide.cortar', { corpo: d.corpo, ok: c.ok, out: c.out.trim().slice(-300), err: c.err.slice(-300) });
    if (!c.ok) return { ok: false, erro: `pirâmide cortar: ${(c.err || c.out).trim().slice(-400)}` };
    const manifestoArq = path.join(saida, d.corpo, 'manifesto.json');
    const p = await py(cfg.piramide, ['publicar', saida], 30);
    log('piramide.publicar', { corpo: d.corpo, ok: p.ok, out: p.out.trim().slice(-300), err: p.err.slice(-300) });
    if (!p.ok) return { ok: false, erro: `pirâmide publicar: ${(p.err || p.out).trim().slice(-400)}` };
    return { ok: true, manifesto: JSON.parse(fs.readFileSync(manifestoArq, 'utf8')) };
  }

  return { fabricar, publicar, esquecer, garantirFila };
}
