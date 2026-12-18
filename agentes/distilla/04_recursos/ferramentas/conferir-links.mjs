#!/usr/bin/env node
// Confere as tabelas de 04_recursos/links/*.md: para cada linha com um link na 1ª coluna, faz um pedido HTTP (HEAD; GET quando o
// servidor recusa HEAD), espera entre pedidos e reescreve as colunas "Conferido em" e "Status" da própria tabela.
// Status: código HTTP final; "(→ host)" quando o redirecionamento trocou de domínio; "erro: <motivo>" sem resposta.
// Linhas com "Status" = "não conferir" (ex.: vídeos do YouTube, que bloqueia pedidos em massa) são puladas.
//
// Uso (na raiz):  node 04_recursos/ferramentas/conferir-links.mjs [04_recursos/links/arquivo.md ...]   (sem argumento = todos os 04_recursos/links/*.md)
// Opções: --pausa=<ms> (padrão 800). Sem dependências: Node 24 (fetch nativo).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as esperar } from 'node:timers/promises';

const raiz = resolve(import.meta.dirname, '..', '..');
const args = process.argv.slice(2);
const pausa = Number(args.find((a) => a.startsWith('--pausa='))?.split('=')[1] ?? 800);
const arquivos = args.filter((a) => !a.startsWith('--'));
const alvo = arquivos.length
  ? arquivos.map((a) => resolve(a))
  : readdirSync(join(raiz, '04_recursos', 'links')).filter((f) => f.endsWith('.md') && f !== 'README.md').map((f) => join(raiz, '04_recursos', 'links', f));

const hoje = new Date().toISOString().slice(0, 10);
const ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36';

async function conferir(url) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(url, { method, redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': ua, accept: 'text/html,application/xhtml+xml,*/*;q=0.8' } });
      if (method === 'HEAD' && r.status >= 400) continue; // vários servidores só respondem direito ao GET
      const de = new URL(url).host.replace(/^www\./, '');
      const para = new URL(r.url).host.replace(/^www\./, '');
      return `${r.status}${de !== para ? ` (→ ${para})` : ''}`;
    } catch (e) {
      if (method === 'GET') return `erro: ${e.cause?.code ?? e.name}`;
    }
  }
}

for (const arq of alvo) {
  const linhas = readFileSync(arq, 'utf8').split('\n');
  let cab = null;
  let n = 0;
  for (let i = 0; i < linhas.length; i++) {
    const l = linhas[i];
    if (!l.startsWith('|')) { cab = null; continue; }
    const cel = l.split('|').slice(1, -1).map((c) => c.trim());
    if (!cab) { cab = cel; continue; }
    if (/^-+$/.test(cel[0].replace(/[:\s]/g, ''))) continue;
    const iData = cab.indexOf('Conferido em');
    const iStatus = cab.indexOf('Status');
    if (iData < 0 || iStatus < 0 || cel[iStatus] === 'não conferir') continue;
    const url = cel[0].match(/\((https?:\/\/[^)\s]+)\)/)?.[1] ?? cel[0].match(/https?:\/\/\S+/)?.[0];
    if (!url) continue;
    cel[iStatus] = await conferir(url);
    cel[iData] = hoje;
    linhas[i] = `| ${cel.join(' | ')} |`;
    n++;
    process.stdout.write(`${cel[iStatus].padEnd(14)} ${url}\n`);
    await esperar(pausa);
  }
  writeFileSync(arq, linhas.join('\n'));
  console.log(`${arq}: ${n} link(s) conferido(s)`);
}
