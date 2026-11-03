// Conferência de uma tela publicada do painel em 375, 768 e 1440 px, na VPS e sem IA (Distilla gerenciada, 03/11).
// Uso (na cópia ~/build/distilla-gerenciada, que tem o Playwright): node scripts/distilla/conferir-tela.mjs <rota>
//   [--texto "<texto que a versão nova mostra>"] [--esperar-min 8] [--base https://sintetica-painel-olive.vercel.app]
// Com --texto, espera a Vercel publicar (recarrega até achar o texto ou passar o tempo). Para cada largura: o texto
// apareceu?, estouro horizontal (scrollWidth > largura), alvos de toque menores que 24 px e a captura em PNG em
// ~/.sintetica/distilla/conferencias/<carimbo>/. Sessão: o cookie do painel (uso interno) com o usuário gabriel.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opcao = (nome, padrao) => {
  const i = args.indexOf(`--${nome}`);
  return i >= 0 ? args[i + 1] : padrao;
};
const rota = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--'))) || '/';
const base = opcao('base', process.env.PAINEL_WEB_URL || 'https://sintetica-painel-olive.vercel.app');
const texto = opcao('texto', '');
const esperarMs = Number(opcao('esperar-min', '8')) * 60_000;
const carimbo = new Date().toISOString().replace(/[:.]/g, '-');
const pasta = join(homedir(), '.sintetica', 'distilla', 'conferencias', carimbo);
mkdirSync(pasta, { recursive: true });

const sessao = Buffer.from(
  JSON.stringify({ userId: '1c628c6e-f8a8-44bb-9efb-d4eece6ec1e1', email: 'gabriel', role: 'admin', createdAt: Date.now(), expiresAt: Date.now() + 3_600_000 }),
).toString('base64url');
const LARGURAS = [
  { nome: '375', width: 375, height: 812 },
  { nome: '768', width: 768, height: 1024 },
  { nome: '1440', width: 1440, height: 900 },
];

const navegador = await chromium.launch({ headless: true });
const resultado = { base, rota, texto: texto || null, pasta, larguras: {} };
try {
  for (const l of LARGURAS) {
    const ctx = await navegador.newContext({ viewport: { width: l.width, height: l.height } });
    await ctx.addCookies([{ name: 'sintetica_session', value: sessao, url: base }]);
    const pagina = await ctx.newPage();
    const fim = Date.now() + (l.nome === '375' ? esperarMs : 60_000);
    let achou = !texto;
    do {
      await pagina.goto(new URL(rota, base).toString(), { waitUntil: 'networkidle', timeout: 60_000 }).catch(() => undefined);
      if (texto) achou = (await pagina.locator('body').innerText().catch(() => '')).includes(texto);
      if (!achou) await pagina.waitForTimeout(20_000);
    } while (!achou && Date.now() < fim);
    const medida = await pagina.evaluate(() => {
      const largura = window.innerWidth;
      const pequenos = [...document.querySelectorAll('a, button, [role="button"], input, [role="option"]')]
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24)).length;
      return { scrollWidth: document.documentElement.scrollWidth, largura, estouro: document.documentElement.scrollWidth > largura + 1, alvosPequenos: pequenos, url: location.pathname };
    });
    const captura = join(pasta, `${l.nome}.png`);
    await pagina.screenshot({ path: captura, fullPage: false });
    resultado.larguras[l.nome] = { textoApareceu: achou, ...medida, captura };
    await ctx.close();
  }
} finally {
  await navegador.close();
}
const ok = Object.values(resultado.larguras).every((r) => r.textoApareceu && !r.estouro);
console.log(JSON.stringify({ ok, ...resultado }, null, 2));
process.exit(ok ? 0 : 1);
