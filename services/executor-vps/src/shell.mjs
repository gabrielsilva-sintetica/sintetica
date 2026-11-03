// Tipo `comando` (02/11, pedido do Gabriel: "conectar o Atlas perfeitamente às ferramentas da VPS"): o pedido é um comando
// bash que roda na VPS, na pasta do repositório, sem IA (ffmpeg, rclone, docker, psql, scripts do repositório). A saída
// volta pela fila como a de qualquer pedido, e a conclusão grava o uso com purpose `vps-comando` (custo 0).
import { spawn } from 'node:child_process';
import { pastaDoRepo } from './claude.mjs';
import { textoDoAviso } from './aviso.mjs';

const SAIDA_MAXIMA = 100_000;

/** Tira o aviso do método que o agente põe antes de todo pedido (num comando ele viraria código). */
export function semAviso(texto) {
  let t = String(texto || '');
  const aviso = textoDoAviso();
  if (aviso && t.startsWith(aviso)) t = t.slice(aviso.length).replace(/^\s*(---\s*)?/, '');
  if (t.startsWith('MÉTODO DO GABRIEL')) {
    const i = t.indexOf('\n\n');
    t = i >= 0 ? t.slice(i + 2) : '';
  }
  return t.trim();
}

export function rodarShell(cfg, pedido) {
  const comando = semAviso(pedido.prompt);
  const limiteMs = (cfg.comandoMin || 10) * 60_000;
  return new Promise((resolve) => {
    if (!comando) return resolve({ ok: false, erro: 'comando vazio', voltas: 0, modelo: 'bash' });
    const filho = spawn('bash', ['-lc', comando], { cwd: pastaDoRepo(cfg, pedido.repo), env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';
    const juntar = (d) => {
      saida += d.toString();
      if (saida.length > SAIDA_MAXIMA * 2) saida = saida.slice(-SAIDA_MAXIMA);
    };
    filho.stdout.on('data', juntar);
    filho.stderr.on('data', juntar);
    const relogio = setTimeout(() => filho.kill('SIGKILL'), limiteMs);
    filho.on('error', (e) => {
      clearTimeout(relogio);
      resolve({ ok: false, erro: e.message, voltas: 1, modelo: 'bash' });
    });
    filho.on('close', (codigo, sinal) => {
      clearTimeout(relogio);
      const result = saida.slice(-SAIDA_MAXIMA);
      if (codigo === 0) return resolve({ ok: true, result, voltas: 1, modelo: 'bash' });
      const motivo = sinal ? `parado por ${sinal} (limite de ${cfg.comandoMin || 10} min)` : `saiu com código ${codigo}`;
      resolve({ ok: false, erro: `${motivo}: ${result.slice(-1500)}`, parcial: result, voltas: 1, modelo: 'bash' });
    });
  });
}
