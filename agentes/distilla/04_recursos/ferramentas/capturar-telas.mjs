#!/usr/bin/env node
// Captura a primeira dobra de páginas públicas em desktop (1440×900) e celular (375×812) com o Chromium do Playwright,
// gravando PNGs com o nome padrão do DRIVE.md: r<NN>-<slug>-<desktop|375>-<AAAA-MM-DD>.png.
// Uma carga por largura, pausa entre sites, nada de clique, login, cookie aceito ou CAPTCHA (METODO §8). Se o site
// bloquear o navegador automatizado, a falha é registrada e a observação fica só pelo navegador embutido.
//
// Uso:
//   node 04_recursos/ferramentas/capturar-telas.mjs --rodada=05 --saida=<pasta> lista.tsv
//   lista.tsv: uma linha por página, "<slug>\t<url>" (linhas com # são ignoradas)
// Depois: copie os PNGs para a pasta sincronizada do Drive (DRIVE.md, subpasta capturas) e registre no inventário.
// Requer o pacote Playwright (por padrão procura em ~/.cache/qa-playwright; troque com --playwright=<pasta>) e o Google Chrome.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';

const opc = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const lista = process.argv.slice(2).find((a) => !a.startsWith('--'));
if (!lista || !opc.rodada || !opc.saida) {
  console.error('uso: node 04_recursos/ferramentas/capturar-telas.mjs --rodada=05 --saida=<pasta> lista.tsv');
  process.exit(1);
}
const req = createRequire(join(resolve(opc.playwright ?? join(homedir(), '.cache', 'qa-playwright')), 'package.json'));
const { chromium } = req('playwright');

const hoje = new Date().toISOString().slice(0, 10);
const saida = resolve(opc.saida);
mkdirSync(saida, { recursive: true });
const pausa = Number(opc.pausa ?? 3000);
const larguras = [
  { nome: 'desktop', viewport: { width: 1440, height: 900 }, isMobile: false },
  { nome: '375', viewport: { width: 375, height: 812 }, isMobile: true, deviceScaleFactor: 2 },
];

const paginas = readFileSync(lista, 'utf8')
  .split(/\r?\n/)
  .filter((l) => l.trim() && !l.startsWith('#'))
  .map((l) => l.split('\t').map((s) => s.trim()));

// Padrão: o Google Chrome instalado na máquina (evita baixar navegador); --navegador=chromium usa o do Playwright.
const browser = await chromium.launch(opc.navegador === 'chromium' ? {} : { channel: 'chrome' });
const log = [];
for (const [slug, url] of paginas) {
  for (const w of larguras) {
    const arquivo = `r${opc.rodada}-${slug}-${w.nome}-${hoje}.png`;
    const ctx = await browser.newContext({ viewport: w.viewport, isMobile: w.isMobile, deviceScaleFactor: w.deviceScaleFactor ?? 1, locale: 'pt-BR' });
    const page = await ctx.newPage();
    try {
      const r = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await page.waitForTimeout(4000); // deixa a primeira dobra assentar (imagens, fontes)
      await page.screenshot({ path: join(saida, arquivo) });
      log.push(`${arquivo}\t${r?.status() ?? '?'}\t${page.url()}`);
      console.log(`ok   ${arquivo} (${r?.status()})`);
    } catch (e) {
      log.push(`${arquivo}\tERRO\t${e.message.split('\n')[0]}`);
      console.log(`erro ${arquivo}: ${e.message.split('\n')[0]}`);
    }
    await ctx.close();
  }
  await esperar(pausa);
}
await browser.close();
writeFileSync(join(saida, `r${opc.rodada}-capturas-${hoje}.log.tsv`), log.join('\n') + '\n');
