// Leitura de repositório pelo Cursor (regra do Gabriel, 31/10: "TODAS as buscas de repositório, leituras ... através do Cloud Cursor e
// do Origin, SEMPRE que possível"; 01/11: o Cursor vai SÓ pela CLI `agent`, nunca por Cloud Agent nem pela API, que cobra saldo
// pré-pago). A máquina pede um `cursor-leitura` na fila da VPS (`painel.vps_pedidos`); o motor `cursor` do executor roda a CLI
// `agent --mode ask` (cursor-2, depois cursor-1, depois Claude Code) e a resposta volta na `saida` do pedido. Os clones dos
// repositórios de cliente estão na VPS (a varredura das seções os mantém em `~/.sintetica/maquina-viva/repos`); a CLI lê pelo
// caminho absoluto (testado em 02/11: clone da K2CON lido em 17,8 s).
import fs from 'node:fs';
import path from 'node:path';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

/** Nome da pasta do clone, igual ao da varredura (`varrer_secoes.py`): o último trecho da URL com o que não é letra, número, `_` ou `-` trocado por `-`. */
export const nomeDoClone = (url) => String(url || '').replace(/\/+$/, '').replace(/\.git$/, '').split('/').pop().replace(/[^a-zA-Z0-9_-]/g, '-');

/** Onde está o clone deste repositório na VPS: o da própria Sintetica fica em `cfg.raiz`; os de cliente, em `cfg.reposDir`. */
export function pastaDoClone(cfg, repoUrl) {
  if (!repoUrl) return null;
  const nome = nomeDoClone(repoUrl);
  const candidatos = nome === 'sintetica' ? [cfg.raiz] : [path.join(cfg.reposDir, nome)];
  return candidatos.find((p) => fs.existsSync(path.join(p, '.git'))) || null;
}

/** O pedido de leitura de um corpo: o que a seção faz de verdade, em poucas linhas, para o brief visual. */
export function pedidoDeLeitura(d, pasta) {
  const onde = d.caminhos?.length ? d.caminhos.map((c) => path.posix.join(pasta, c)).join(' e ') : pasta;
  return [
    `SOMENTE LEITURA. Leia ${onde} (clone de repositório) e descreva em INGLÊS, em no máximo 600 caracteres e sem listas, o que ${d.tipo === 'secao' ? `a seção "${d.nome}" do projeto ${d.projetoNome}` : `o projeto ${d.projetoNome}`} faz de verdade:`,
    'o que as pessoas fazem nele (telas e fluxos principais), seu tamanho e maturidade (maduro, em obra, mínimo), e 3 elementos físicos concretos que o representariam numa cena (por exemplo portões, torres, pistas, vitrines, cofres).',
    'Responda só o texto, sem introdução e sem citar nomes de arquivos.',
  ].join(' ');
}

/**
 * Pede a leitura pela fila e espera. Devolve { ok, texto, conta, agente, segundos } ou { ok: false, erro }.
 * `agente` é o id do pedido na fila. `dormirImpl` existe para os testes.
 */
export async function lerRepositorio({ sb, pedido, nome, corpo, pedidoPor = 'maquina-viva', esperarS = 300, passoMs = 5000, dormirImpl = dormir }) {
  const inicio = Date.now();
  let id;
  try {
    id = (await sb.rpc('vps_pedido_criar', {
      agente: 'edwin', titulo: nome, prompt: pedido, repo: 'sintetica', pedido_por: pedidoPor,
      ref: { tipo: 'cursor-leitura', frente: 'gvi-maquina-viva', corpo },
    })).id;
  } catch (e) {
    return { ok: false, erro: `não consegui pedir a leitura na fila: ${e.message}` };
  }
  const fim = inicio + esperarS * 1000;
  while (Date.now() < fim) {
    await dormirImpl(passoMs);
    let p;
    try { p = await sb.rpc('vps_pedido_ver', { id }); } catch { continue; }
    if (p?.estado === 'feito') {
      const texto = resumoDaLeitura(p.saida);
      return texto ? { ok: true, texto, conta: String(p.modelo || '').match(/cursor-\d/)?.[0] || p.modelo || 'fila', agente: id, segundos: Math.round((Date.now() - inicio) / 1000) }
        : { ok: false, erro: `pedido ${id} terminou sem texto`, agente: id };
    }
    if (['erro', 'cancelado'].includes(p?.estado)) return { ok: false, erro: `pedido ${id} terminou em ${p.estado}: ${String(p.erro || '').slice(0, 160)}`, agente: id };
  }
  return { ok: false, erro: `a leitura ${id} não voltou em ${esperarS} s (o pedido segue na fila)`, agente: id };
}

/** O CLI costuma abrir com uma linha de "Exploring…": fica o último bloco de texto, numa linha só, até 700 caracteres. */
export function resumoDaLeitura(saida) {
  const blocos = String(saida || '').split(/\n\s*\n/).map((b) => b.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return (blocos.at(-1) || '').slice(0, 700);
}
