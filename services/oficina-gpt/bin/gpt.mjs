#!/usr/bin/env node
// Oficina GPT. `estado` = Chrome no ar e login (captura em ~/.sintetica/oficina-gpt/estado.png).
// `rodar` = lê o pedido em JSON na entrada padrão ({id, tipo, prompt, arquivos?, timeoutMin?}) e imprime o resultado em JSON.
// `rodar --tipo imagem --prompt "..."` = o mesmo, pela linha de comando (teste à mão).
import { estado, rodarPedido, TIPOS } from '../src/oficina.mjs';

const [cmd, ...resto] = process.argv.slice(2);
const opcao = (nome) => { const i = resto.indexOf(`--${nome}`); return i >= 0 ? resto[i + 1] : undefined; };

async function lerEntrada() {
  let t = '';
  for await (const c of process.stdin) t += c;
  return JSON.parse(t);
}

try {
  if (cmd === 'estado') {
    console.log(JSON.stringify(await estado()));
  } else if (cmd === 'rodar') {
    const pedido = opcao('prompt') ? { tipo: opcao('tipo') || 'documento', prompt: opcao('prompt'), id: opcao('id') } : await lerEntrada();
    if (!TIPOS.includes(pedido.tipo)) throw new Error(`tipo aceita ${TIPOS.join(', ')}`);
    console.log(JSON.stringify(await rodarPedido(pedido)));
  } else {
    console.error('Uso: gpt.mjs estado | gpt.mjs rodar < pedido.json | gpt.mjs rodar --tipo imagem --prompt "..."');
    process.exit(2);
  }
} catch (e) {
  console.log(JSON.stringify({ ok: false, erro: String(e.message || e).slice(0, 1500) }));
  process.exit(1);
}
