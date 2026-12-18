// A oficina: abre uma conversa nova no ChatGPT do Chrome persistente da VPS (CDP em 127.0.0.1:9223), anexa os arquivos,
// manda o pedido, espera a resposta terminar e grava o resultado em arquivo: resposta.md, os blocos de código e as
// imagens na resolução original (fetch dentro da página, com a sessão; reserva: canvas no naturalWidth).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { comAviso } from './aviso.mjs';

export const CDP = process.env.OFICINA_GPT_CDP || 'http://127.0.0.1:9223';
export const PASTA = process.env.OFICINA_GPT_PASTA || path.join(os.homedir(), '.sintetica', 'oficina-gpt');
const URL_GPT = 'https://chatgpt.com/';
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export const TIPOS = ['documento', 'edicao', 'codigo', 'imagem'];

// O que vai antes do pedido em cada tipo (só o formato da entrega; o pedido em si vem da fila).
const ABERTURA = {
  documento: 'Processe o(s) documento(s) anexado(s) conforme o pedido abaixo. Entregue o resultado completo em Markdown.',
  edicao: 'Edite conforme o pedido abaixo. Entregue só o texto final editado, completo, em Markdown.',
  codigo: 'Escreva o código pedido abaixo. Entregue cada arquivo num bloco de código com a linguagem marcada e, na linha antes do bloco, o nome do arquivo.',
  imagem: 'Gere uma imagem com a ferramenta de imagem a partir do prompt abaixo. Não faça perguntas: gere direto.',
};

export function montarPrompt(tipo, prompt) {
  const abertura = ABERTURA[tipo];
  const corpo = abertura ? `${abertura}\n\n${prompt}` : prompt;
  return tipo === 'imagem' ? corpo : comAviso(corpo); // o aviso do método (processo/08) vai nos pedidos de texto; o prompt de imagem segue só com o PromptLens
}

const EXT = { js: 'js', javascript: 'js', mjs: 'mjs', ts: 'ts', typescript: 'ts', tsx: 'tsx', jsx: 'jsx', python: 'py', py: 'py', bash: 'sh', sh: 'sh', shell: 'sh', html: 'html', css: 'css', json: 'json', sql: 'sql', rust: 'rs', rs: 'rs', go: 'go', java: 'java', yaml: 'yml', yml: 'yml', markdown: 'md', md: 'md', powershell: 'ps1', c: 'c', cpp: 'cpp', csharp: 'cs', php: 'php', ruby: 'rb' };

/** Blocos ```lang ...``` da resposta, com o nome de arquivo citado na linha anterior quando houver. */
export function blocosDeCodigo(md) {
  const blocos = [];
  const re = /(?:^|\n)([^\n]*)\n(?:[ \t]*\n)?```([\w+#.-]*)[^\n]*\n([\s\S]*?)\n```/g;
  let m;
  while ((m = re.exec(`\n${md}`))) {
    const linha = m[1];
    const nome = (linha.match(/[`*]*([\w./-]+\.[A-Za-z0-9]{1,6})[`*]*/) || [])[1] || null;
    const lang = m[2].toLowerCase();
    blocos.push({ nome, lang, codigo: m[3] });
  }
  return blocos;
}

export async function conectar() {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.connectOverCDP(CDP);
  const ctx = browser.contexts()[0] || (await browser.newContext());
  return { browser, ctx };
}

// Seletores da página do ChatGPT (conferidos logado em 31/10/2026: quase sem data-testid; rótulos aria em português,
// pelo --lang=pt-BR do Chrome). Os antigos ficam como reserva.
const SEL = {
  // o editor de código das respostas (CodeMirror, .cm-content) também é contenteditable: fica de fora
  caixa: '#prompt-textarea, .ProseMirror[contenteditable="true"], [contenteditable="true"]:not(.cm-content)',
  enviar: 'button[aria-label="Enviar"], [data-testid="send-button"]',
  parar: 'button[aria-label="Parar"], [data-testid="stop-button"]',
  copiar: 'button[aria-label="Copiar"], [data-testid="copy-turn-action-button"]',
  perfil: 'button[aria-label="Abrir menu do perfil"], [data-testid="accounts-profile-button"]',
};

/** Logado = o menu do perfil aparece e não há botão de entrar. */
export async function estaLogado(page) {
  const perfil = await page.locator(SEL.perfil).count().catch(() => 0);
  const entrar = await page.getByRole('button', { name: /^(Log in|Entrar)$/ }).count().catch(() => 0);
  return perfil > 0 && entrar === 0;
}

async function anexar(page, arquivos) {
  if (!arquivos?.length) return;
  for (const a of arquivos) if (!fs.existsSync(a)) throw new Error(`arquivo não existe na VPS: ${a}`);
  // o campo de anexo geral (sem accept de imagem) aceita documentos; sem ele, o primeiro campo de arquivo
  const inputs = page.locator('input[type="file"]');
  const n = await inputs.count();
  let alvo = null;
  for (let i = 0; i < n; i += 1) {
    const accept = (await inputs.nth(i).getAttribute('accept')) || '';
    if (!accept || !/^image\//.test(accept)) { alvo = inputs.nth(i); break; }
  }
  await (alvo || inputs.first()).setInputFiles(arquivos);
  // espera o upload: o botão de enviar fica habilitado quando os anexos terminam
  await page.locator(SEL.caixa).first().click();
  await dormir(1500);
}

async function enviar(page, prompt) {
  const caixa = page.locator(SEL.caixa).first();
  await caixa.click();
  await page.keyboard.insertText(prompt);
  const botao = page.locator(SEL.enviar).first();
  await botao.waitFor({ state: 'visible', timeout: 30_000 });
  for (let i = 0; i < 240 && (await botao.isDisabled()); i += 1) await dormir(500); // anexos ainda subindo
  await botao.click();
}

/** Estado da última resposta: texto, imagens (src e tamanho natural), se ainda está gerando. */
async function ultimaResposta(page) {
  return page.evaluate((sel) => {
    // cada turno ([data-turn-key]) traz pergunta e resposta; a resposta vem depois do título "ChatGPT disse:"
    const turnos = [...document.querySelectorAll('[data-turn-key]')];
    const turno = turnos.at(-1) || null;
    const estado = turno?.querySelector('[data-talvt-turn-state]')?.getAttribute('data-talvt-turn-state') || null;
    const bruto = turno ? turno.innerText : '';
    const marca = bruto.search(/ChatGPT (disse|said):/);
    const texto = marca >= 0 ? bruto.slice(marca).replace(/^ChatGPT (disse|said):\s*/, '').trim() : '';
    const imgs = turno ? [...turno.querySelectorAll('img')]
      .filter((i) => i.naturalWidth >= 256 && !/avatar|favicon/i.test(i.src))
      .map((i) => ({ src: i.currentSrc || i.src, w: i.naturalWidth, h: i.naturalHeight, completa: i.complete, alt: i.alt || '' })) : [];
    const textoTurno = turno ? turno.innerText : '';
    return {
      n: turnos.length,
      texto,
      completo: estado === 'complete',
      gerando: !!document.querySelector(sel.parar),
      criandoImagem: /criando imagem|creating image|gerando imagem|generating image/i.test(textoTurno),
      imgs,
    };
  }, SEL);
}

/** Espera a resposta nova terminar: sem botão de parar e estável; no tipo imagem, a imagem final (estável) na tela. */
async function esperar(page, nAntes, tipo, timeoutMs) {
  const fim = Date.now() + timeoutMs;
  let anterior = '';
  let estavelDesde = 0;
  let r;
  while (Date.now() < fim) {
    await dormir(2000);
    r = await ultimaResposta(page);
    if (r.n <= nAntes) continue;
    const assinatura = `${r.texto.length}|${r.imgs.map((i) => `${i.src}:${i.w}:${i.completa}`).join(',')}`;
    if (assinatura !== anterior) { anterior = assinatura; estavelDesde = Date.now(); continue; }
    const parado = Date.now() - estavelDesde;
    if (r.gerando || !r.completo) continue;
    if (tipo === 'imagem') {
      if (r.imgs.length && !r.criandoImagem && r.imgs.every((i) => i.completa) && parado >= 8000) return r;
      if (!r.imgs.length && !r.criandoImagem && parado >= 90_000) return r; // recusou ou bateu limite: devolve o texto
    } else if (parado >= 4000) {
      return r;
    }
  }
  throw new Error(`a resposta do ChatGPT não terminou em ${Math.round(timeoutMs / 60000)} min`);
}

/** Os blocos de código da última resposta, linha a linha (CodeMirror: uma .cm-line por linha; a cópia do ChatGPT as junta). */
async function codigoDaTela(page) {
  return page.evaluate(() => {
    const turno = [...document.querySelectorAll('[data-turn-key]')].at(-1);
    if (!turno) return [];
    return [...turno.querySelectorAll('.cm-content')].map((c) => ({
      lang: c.getAttribute('data-language') || '',
      codigo: [...c.querySelectorAll('.cm-line')].map((l) => l.textContent).join('\n'),
    }));
  });
}

/** Troca cada bloco ``` do Markdown copiado pelo bloco remontado da tela, na mesma ordem. */
export function consertarBlocos(md, blocos) {
  if (!blocos?.length) return md;
  let i = 0;
  const cerca = '```';
  return md.replace(/```[^\n]*\n[\s\S]*?```/g, (m) => {
    const b = blocos[i++];
    return b ? `${cerca}${b.lang}\n${b.codigo}\n${cerca}` : m;
  });
}

/** Texto em Markdown pelo botão de copiar do ChatGPT (área de transferência interceptada); reserva: innerText. */
async function copiarMarkdown(page, reserva) {
  try {
    await page.evaluate(() => {
      window.__oficinaCopia = null;
      const c = navigator.clipboard;
      c.writeText = async (t) => { window.__oficinaCopia = t; };
      c.write = async (itens) => {
        for (const it of itens) if (it.types.includes('text/plain')) window.__oficinaCopia = await (await it.getType('text/plain')).text();
      };
    });
    const botoes = page.locator(SEL.copiar);
    const n = await botoes.count();
    if (!n) return reserva;
    await botoes.nth(n - 1).click();
    for (let i = 0; i < 10; i += 1) {
      const t = await page.evaluate(() => window.__oficinaCopia);
      if (t) return t;
      await dormir(300);
    }
  } catch { /* usa a reserva */ }
  return reserva;
}

/** Baixa a imagem dentro da página (com a sessão): bytes originais. Reserva: canvas no tamanho natural, PNG. */
async function bytesDaImagem(page, src) {
  const r = await page.evaluate(async (s) => {
    const paraB64 = (blob) => new Promise((ok, falha) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = falha; f.readAsDataURL(blob); });
    try {
      const resp = await fetch(s, { credentials: 'include' });
      if (resp.ok) return { dataUrl: await paraB64(await resp.blob()), via: 'fetch' };
    } catch { /* canvas */ }
    const img = [...document.querySelectorAll('img')].find((i) => (i.currentSrc || i.src) === s);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    return { dataUrl: c.toDataURL('image/png'), via: 'canvas' };
  }, src);
  const [cab, b64] = r.dataUrl.split(',');
  const mime = (cab.match(/data:([^;]+)/) || [])[1] || 'image/png';
  return { buf: Buffer.from(b64, 'base64'), mime, via: r.via };
}

/** Lê largura × altura do PNG/JPEG/WEBP nos próprios bytes (conferência da resolução original). */
export function tamanhoDaImagem(buf) {
  if (buf.slice(1, 4).toString() === 'PNG') return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') {
    const tipo = buf.slice(12, 16).toString();
    if (tipo === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
    if (tipo === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
    if (tipo === 'VP8L') { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return { w: null, h: null };
}

/**
 * Roda um pedido. `{ id, tipo, prompt, arquivos?, timeoutMin? }` → `{ ok, texto, arquivos: [{caminho, tipo, largura, altura}], conversa, pasta }`.
 * Nunca deixa a aba aberta (a conversa fica no histórico do ChatGPT).
 */
export async function rodarPedido({ id, tipo, prompt, arquivos = [], timeoutMin = 15 }) {
  const pasta = path.join(PASTA, 'saidas', String(id || Date.now()));
  fs.mkdirSync(pasta, { recursive: true });
  const { browser, ctx } = await conectar();
  const page = await ctx.newPage();
  try {
    await page.goto(URL_GPT, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    await page.locator(SEL.caixa).first().waitFor({ timeout: 60_000 });
    if (!(await estaLogado(page))) throw new Error('o ChatGPT da VPS não está logado (entrar uma vez pela tela: túnel SSH na porta 6080)');
    await anexar(page, arquivos);
    const nAntes = (await ultimaResposta(page)).n;
    await enviar(page, montarPrompt(tipo, prompt));
    const r = await esperar(page, nAntes, tipo, timeoutMin * 60_000);
    let texto = consertarBlocos(await copiarMarkdown(page, r.texto), await codigoDaTela(page));
    if (/^(Editar|Edit|Esta conversa está sendo útil até agora\?|Is this conversation helpful so far\?)$/i.test(texto.trim())) texto = ''; // resposta só com a imagem: o texto é o rótulo do botão
    const saidas = [];
    fs.writeFileSync(path.join(pasta, 'resposta.md'), texto);
    saidas.push({ caminho: path.join(pasta, 'resposta.md'), tipo: 'text/markdown' });
    if (tipo === 'codigo' || tipo === 'edicao') {
      blocosDeCodigo(texto).forEach((b, i) => {
        const nome = b.nome ? path.basename(b.nome) : `codigo-${i + 1}.${EXT[b.lang] || 'txt'}`;
        const caminho = path.join(pasta, nome);
        fs.writeFileSync(caminho, `${b.codigo}\n`);
        saidas.push({ caminho, tipo: 'text/plain', lang: b.lang || null });
      });
    }
    const vistas = new Set();
    for (const img of r.imgs) {
      if (vistas.has(img.src)) continue;
      vistas.add(img.src);
      const { buf, mime, via } = await bytesDaImagem(page, img.src);
      const ext = mime.includes('webp') ? 'webp' : mime.includes('jpeg') ? 'jpg' : 'png';
      const caminho = path.join(pasta, `imagem-${vistas.size}.${ext}`);
      fs.writeFileSync(caminho, buf);
      const t = tamanhoDaImagem(buf);
      saidas.push({ caminho, tipo: mime, largura: t.w ?? img.w, altura: t.h ?? img.h, via, bytes: buf.length });
    }
    const ok = tipo !== 'imagem' || saidas.some((s) => s.tipo.startsWith('image/'));
    return { ok, erro: ok ? null : `o ChatGPT não gerou imagem: ${texto.slice(0, 400)}`, texto, arquivos: saidas, conversa: page.url(), pasta };
  } finally {
    await page.close().catch(() => {});
    await browser.close().catch(() => {}); // só desconecta: o Chrome do serviço continua aberto
  }
}

/** Estado da oficina: Chrome no ar, logado ou não, e uma captura da tela em PASTA/estado.png. */
export async function estado() {
  const { browser, ctx } = await conectar();
  const page = ctx.pages().find((p) => p.url().startsWith(URL_GPT)) || (await ctx.newPage());
  try {
    if (!page.url().startsWith(URL_GPT)) await page.goto(URL_GPT, { waitUntil: 'domcontentloaded' });
    await page.locator(SEL.caixa).first().waitFor({ timeout: 30_000 }).catch(() => {});
    const captura = path.join(PASTA, 'estado.png');
    fs.mkdirSync(PASTA, { recursive: true });
    const logado = await estaLogado(page);
    // aba em segundo plano não pinta: a captura vem da aba da frente e não trava o estado
    const frente = ctx.pages().find((p) => p.url().startsWith('http')) || page;
    const ok = await frente.screenshot({ path: captura, timeout: 10_000 }).then(() => true, () => false);
    return { chrome: true, logado, url: page.url(), abas: ctx.pages().map((p) => p.url().slice(0, 80)), captura: ok ? captura : null };
  } finally {
    await browser.close().catch(() => {});
  }
}
