// Motor `gpt`: o pedido do agente `gpt` vai para a Oficina GPT (services/oficina-gpt: ChatGPT web no Chrome persistente
// da VPS). Cada pedido abre a própria aba no mesmo Chrome; vários rodam juntos (vagas do executor-gpt). O resultado fica em arquivo; a saída leva texto e caminhos.
import { spawn } from 'node:child_process';
import { comContextoDoPedido } from './aviso.mjs'; // processo/11: com ref.projeto o prompt leva os 2 MDs base do projeto

/** Monta a saída do pedido: a resposta e a lista de arquivos (imagem com largura × altura originais). */
export function saidaDaOficina(r) {
  const linhas = (r.arquivos || []).map((a) => `- \`${a.caminho}\`${a.largura ? ` (${a.largura}×${a.altura}, ${a.tipo})` : ''}`);
  return `${r.texto || ''}\n\n---\n**Arquivos na VPS** (${r.pasta || ''}):\n${linhas.join('\n')}\n\nConversa: ${r.conversa || ''}`.trim();
}

export function rodarGpt(cfg, pedido) {
  const entrada = {
    id: pedido.id, tipo: pedido.ref?.tipo, prompt: comContextoDoPedido(pedido.prompt, pedido.ref),
    arquivos: Array.isArray(pedido.ref?.arquivos) ? pedido.ref.arquivos : [], timeoutMin: cfg.gptTimeoutMin,
  };
  return new Promise((resolve) => {
    const filho = spawn(process.execPath, [cfg.oficinaGptBin, 'rodar'], { stdio: ['pipe', 'pipe', 'pipe'], env: process.env });
    let out = '';
    let err = '';
    filho.stdout.on('data', (d) => { out += d; });
    filho.stderr.on('data', (d) => { err += d; });
    filho.on('error', (e) => resolve({ ok: false, erro: `não abriu a oficina gpt: ${e.message}` }));
    filho.on('close', () => {
      let r;
      try { r = JSON.parse(out.trim().split('\n').at(-1)); } catch { return resolve({ ok: false, erro: (err || out).trim().slice(-1500) || 'oficina gpt sem saída' }); }
      resolve({ ok: !!r.ok, erro: r.ok ? null : r.erro, result: r.texto != null ? saidaDaOficina(r) : '', sessao: r.conversa || null, voltas: 1, modelo: 'chatgpt-web' });
    });
    filho.stdin.on('error', () => {});
    filho.stdin.end(JSON.stringify(entrada));
  });
}
