// Mede o agrupamento por proximidade (Gestalt) num formulário público: distância rótulo→campo (dentro do grupo) e
// fim do campo→próximo rótulo (entre grupos), em CSS px, com o Chrome headless pelo protocolo de depuração (CDP).
// Só lê posições (getBoundingClientRect); não clica, não envia, não usa conta. Conceito: 03_conhecimento/design/conceitos/11-gestalt.md.
// Uso (Node 20 precisa da flag; Node 22+ não):
//   node --experimental-websocket 04_recursos/ferramentas/medir-espacos-de-formulario.mjs <url> [largura=1280]
// Saída: JSON com título, nº de campos com rótulo acima, listas "dentro" e "entre" (px). Razão = entre / dentro.
// Limites: só rótulos com for= ligados a campos com id; rótulo ao lado do campo é ignorado; páginas que exigem JS
// pesado ou bloqueiam headless podem voltar 0 campos (registre e troque de site, RITUAIS §8).
import { spawn } from 'node:child_process';
import { rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [url, largura = '1280'] = process.argv.slice(2);
const porta = 9300 + Math.floor(Math.random() * 500);
const perfil = join(tmpdir(), 'medir-espacos-' + porta);
const chrome = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${porta}`,
  `--window-size=${largura},900`, '--user-data-dir=' + perfil, 'about:blank'], { stdio: 'ignore' });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
let alvo;
for (let i = 0; i < 40 && !alvo; i++) { await espera(250); try { alvo = (await (await fetch(`http://127.0.0.1:${porta}/json`)).json()).find((t) => t.type === 'page'); } catch {} }
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const cdp = (method, params = {}) => new Promise((r) => { const n = ++id; pend[n] = r; ws.send(JSON.stringify({ id: n, method, params })); });
await cdp('Page.enable'); await cdp('Page.navigate', { url }); await espera(7000);
const js = `(() => {
  const campos = [...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea')]
    .filter((c) => c.offsetParent && c.id);
  const linhas = [];
  for (const c of campos) {
    const l = document.querySelector('label[for="' + CSS.escape(c.id) + '"]'); if (!l || !l.offsetParent) continue;
    const lr = l.getBoundingClientRect(), cr = c.getBoundingClientRect();
    if (cr.top < lr.bottom - 2) continue; // rótulo ao lado, não acima
    linhas.push({ campo: c.id, rotuloTopo: lr.top + scrollY, rotuloBase: lr.bottom + scrollY, campoTopo: cr.top + scrollY, campoBase: cr.bottom + scrollY });
  }
  linhas.sort((a, b) => a.rotuloTopo - b.rotuloTopo);
  const dentro = linhas.map((x) => Math.round(x.campoTopo - x.rotuloBase));
  const entre = []; for (let i = 1; i < linhas.length; i++) { const g = Math.round(linhas[i].rotuloTopo - linhas[i - 1].campoBase); if (g > 0 && g < 200) entre.push(g); }
  return JSON.stringify({ titulo: document.title, campos: linhas.length, dentro, entre });
})()`;
const r = await cdp('Runtime.evaluate', { expression: js, returnByValue: true });
console.log(url, largura + 'px', r.result?.result?.value || JSON.stringify(r.result));
ws.close(); chrome.kill();
await espera(500); rmSync(perfil, { recursive: true, force: true });
