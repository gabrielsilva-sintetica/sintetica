// Galáxia no WebView do Android (redroid na VPS, ver subir-android.sh) em modo toque: entra com o login de teste do
// servidor local, arrasta com o toque do próprio Android (adb) e compara a tela que o Android mostra (screencap) com a
// pintura do navegador (DevTools). Se a pintura tem o corpo e a tela não, o defeito é do compositor do Android.
// Uso, na VPS: BASE=http://localhost:3155 OUT=/tmp/gt node galaxia-toque.mjs
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const ADB = `${process.env.HOME}/android-sdk/platform-tools/adb -s 127.0.0.1:5555`;
const OUT = process.env.OUT ?? '/tmp/gt';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const lista = await (await fetch('http://127.0.0.1:9333/json/list')).json();
const ws = new WebSocket(lista.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const cdp = (method, params = {}) =>
  new Promise((r) => {
    const meu = ++id;
    const f = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id === meu) {
        ws.removeEventListener('message', f);
        r(m.result);
      }
    };
    ws.addEventListener('message', f);
    ws.send(JSON.stringify({ id: meu, method, params }));
  });
const js = async (e) => (await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }))?.result?.value;
const tela = async (nome) => {
  execSync(`${ADB} exec-out screencap -p > ${OUT}-${nome}-android.png`);
  const shot = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${OUT}-${nome}-pintura.png`, Buffer.from(shot.data, 'base64'));
};
// o redroid não tem tela de toque: liga o modo toque (pointer: coarse), como no celular
await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await js(`fetch('/api/auth/login',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({username:'teste-local',password:'teste-local'})}).then(r=>r.status)`);
await js(`location.href='/?v=${Date.now()}', 1`);
await espera(25000);
await js(`document.querySelector('[data-corpo]')?.closest('svg').scrollIntoView({block:'center'}), 1`);
await espera(2000);
const estado = `JSON.stringify({coarse:matchMedia('(pointer: coarse)').matches, corpos:document.querySelectorAll('[data-corpo]').length,
  imagens:document.querySelectorAll('svg image').length, sync:document.querySelectorAll('svg image[decoding=sync]').length})`;
console.log('antes', await js(estado));
await tela('antes');
execSync(`${ADB} shell input swipe 600 1100 400 900 1200`);
await espera(3000);
await tela('depois');
console.log('depois', await js(estado));
console.log(`compare ${OUT}-depois-android.png (tela) com ${OUT}-depois-pintura.png (pintura)`);
ws.close();
