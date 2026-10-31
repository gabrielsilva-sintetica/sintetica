// Auditoria de prompts, sem IA: lê os prompts da frota no repositório (Vega, Worker, Scout, Estrategista, Distilla, os
// quatro prompts dos Diretores, o próprio Spider) e confere contra o método de eficiência (processo/05): o que varia vai
// na mensagem e nunca no system (a BASE tem de ser a mesma para o cache ficar quente), prompt sem erro de edição
// (numeração duplicada, placeholder que o código preenche e sumiu) e a BASE congelada em dia com as instruções.
// Funções puras (texto → achados) mais um leitor de repositório que recebe `ler` e `listar` por parâmetro (teste sem disco).
// Cada achado traz o que o modo conserto precisa: `arquivo`, `causa`, `correcao`, `teste`. Só aponta: nenhuma trava (R10, R13).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { cortar, hashCurto } from './util.mjs';

/** Prompts que o Spider audita. `system`: entra no system (tem de ser fixo); `mensagem`: vai na mensagem do usuário. */
export const ALVOS = [
  { arquivo: 'services/agente/src/papeis.ts', tipo: 'system', dono: 'Vega, Worker, Scout e Estrategista (papéis por camada)' },
  { arquivo: 'services/agente/src/distilla/base.ts', tipo: 'system', dono: 'Distilla (base do subagente de front-end)' },
  { arquivo: 'agentes/grokbot/frota/01_PROMPT_GROK_MACHINE.md', tipo: 'mensagem', dono: 'Diretor Grok Machine' },
  { arquivo: 'agentes/grokbot/frota/02_PROMPT_TASK_GIVER.md', tipo: 'mensagem', dono: 'Diretor Task Giver' },
  { arquivo: 'agentes/grokbot/frota/03_PROMPT_VEGA_CHAT.md', tipo: 'mensagem', dono: 'Diretor VEGA Chat' },
  { arquivo: 'agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md', tipo: 'mensagem', dono: 'Diretor VEGA Retro' },
  { arquivo: 'services/spider/prompts/revisao-diaria.md', tipo: 'mensagem', dono: 'Spider (revisão diária)', placeholders: ['{dados}', '{horas}'] },
  { arquivo: 'services/spider/prompts/conserto.md', tipo: 'mensagem', dono: 'Spider (modo conserto)', placeholders: ['{achado}', '{arquivo}', '{causa}', '{correcao}', '{teste}'] },
  { arquivo: 'agentes/spider/prompts/pedido-de-conserto.md', tipo: 'mensagem', dono: 'Spider (conversa de IA do ciclo)', placeholders: ['{check}', '{detalhe}'] },
];

/** Blocos de texto de um arquivo `.ts`: template strings de `const X = \`...\`` e constantes de strings concatenadas longas. */
export function extrairBlocos(fonte) {
  const blocos = [];
  const modelo = /(?:^|\n)(?:export\s+)?const\s+(\w+)\s*(?::[^=]+)?=\s*`([\s\S]*?)`\s*;/g;
  for (const m of fonte.matchAll(modelo)) blocos.push({ nome: m[1], texto: m[2] });
  const concatenada = /(?:^|\n)(?:export\s+)?const\s+(\w+)\s*(?::[^=]+)?=\s*((?:\s*"(?:[^"\\\n]|\\.)*"\s*\+?)+);/g;
  for (const m of fonte.matchAll(concatenada)) {
    const texto = [...m[2].matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map((x) => x[1].replace(/\\n/g, '\n').replace(/\\"/g, '"')).join('');
    if (texto.length > 200) blocos.push({ nome: m[1], texto });
  }
  return blocos;
}

/** Itens numerados (`1. `, `2. `) em listas: devolve os pulos e as repetições de número. Um `1.` recomeça a lista. */
export function problemasDeNumeracao(texto) {
  const problemas = [];
  let anterior = 0;
  for (const linha of texto.split('\n')) {
    const m = /^\s{0,2}(\d{1,2})\.\s+\S/.exec(linha);
    if (!m) continue;
    const n = Number(m[1]);
    if (n === 1) { anterior = 1; continue; }
    if (anterior === 0) { anterior = n; continue; }
    if (n === anterior) problemas.push({ tipo: 'duplicado', numero: n, trecho: cortar(linha.trim(), 70) });
    else if (n > anterior + 1) problemas.push({ tipo: 'pulo', numero: n, esperado: anterior + 1, trecho: cortar(linha.trim(), 70) });
    anterior = n;
  }
  return problemas;
}

const VARIAVEL = [
  [/\b20\d\d-\d\d-\d\d(?:[T ]\d\d:\d\d)?\b/, 'data ou hora fixa'],
  [/\b(?:hoje é|agora são|a data de hoje|data atual:)\b/i, 'data de hoje escrita no texto'],
  [/\$\{[^}]+\}/, 'interpolação (`${...}`)'],
  [/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i, 'uuid'],
  [/\bUS\$\s?\d+[.,]\d+ (?:de )?(?:hoje|do dia)\b/i, 'valor do dia'],
];

/** Conteúdo que muda de uma chamada para outra num texto que deveria ser fixo (system). */
export function conteudoVariavel(texto) {
  const achados = [];
  for (const [re, rotulo] of VARIAVEL) {
    const m = re.exec(texto);
    if (m) achados.push({ rotulo, trecho: cortar(m[0], 60) });
  }
  return achados;
}

/** Audita um texto de prompt. `alvo`: { arquivo, tipo, dono, placeholders? }; `bloco`: nome do bloco dentro do arquivo (ou null). */
export function auditarTexto(alvo, texto, bloco = null) {
  const onde = bloco ? `${alvo.arquivo}#${bloco}` : alvo.arquivo;
  const base = { alvo: onde, arquivo: alvo.arquivo, tipo: 'prompt', conserto: 'spider-vps' };
  const achados = [];

  const numeracao = problemasDeNumeracao(texto);
  if (numeracao.length) {
    const lista = numeracao.map((p) => (p.tipo === 'duplicado' ? `o item ${p.numero} aparece duas vezes ("${p.trecho}")` : `vai do item ${p.esperado - 1} ao ${p.numero} ("${p.trecho}")`)).join('; ');
    achados.push({
      ...base, check: 'prompt_numeracao', gravidade: 'aviso',
      detalhe: `${alvo.dono}: numeração quebrada no prompt (${onde}): ${lista}`,
      causa: 'item acrescentado ou movido sem renumerar a lista; o agente cita regra por número e passa a citar a errada',
      correcao: 'renumerar os itens em sequência, sem mudar o texto de nenhuma regra, e atualizar toda referência a "item N" que mude de número',
      teste: 'o teste da área do arquivo',
      nota_de_cache: alvo.tipo === 'system' ? 'texto do system: a primeira conversa depois do deploy regrava a BASE (cerca de US$ 0,84); juntar com outras mudanças de prompt e aplicar em lote' : undefined,
    });
  }

  if (alvo.tipo === 'system') {
    const variavel = conteudoVariavel(texto);
    if (variavel.length) {
      achados.push({
        ...base, check: 'prompt_variavel_no_system', gravidade: 'aviso',
        detalhe: `${alvo.dono}: o system de ${onde} tem conteúdo que varia (${variavel.map((v) => `${v.rotulo}: "${v.trecho}"`).join('; ')}). O que varia vai na mensagem, nunca no system: senão cada chamada grava a BASE de novo`,
        causa: 'dado do dia ou do usuário escrito no texto fixo; o cache de prefixo é invalidado quando qualquer caractere antes dele muda',
        correcao: 'mover o trecho variável para a mensagem do usuário (bloco <estado_atual> ou equivalente) e deixar no system só o que é fixo',
        teste: 'o teste de cache da área (cache.test.ts) e o teste do prompt',
      });
    }
  }

  const faltando = (alvo.placeholders ?? []).filter((p) => !texto.includes(p));
  if (faltando.length) {
    achados.push({
      ...base, check: 'prompt_placeholder_perdido', gravidade: 'alerta',
      detalhe: `${alvo.dono}: o prompt ${onde} perdeu ${faltando.join(', ')}, que o código preenche. Sem ele a mensagem sai sem os dados`,
      causa: 'edição do prompt apagou o campo que o código substitui',
      correcao: `devolver ${faltando.join(', ')} ao texto, no ponto em que o dado entra`,
      teste: 'o teste da área do arquivo',
    });
  }

  if (texto.length > 16_000 && alvo.tipo === 'system') {
    achados.push({
      ...base, check: 'prompt_grande', gravidade: 'info', conserto: 'nenhum',
      detalhe: `${alvo.dono}: o system de ${onde} tem ${texto.length} caracteres (cerca de ${Math.round(texto.length / 3.6 / 1000)} mil tokens). Cada 1.000 tokens custam ~US$ 0,004 por regravação da BASE`,
    });
  }
  return achados;
}

const sha = (t) => createHash('sha256').update(t).digest('hex');

/** BASE congelada em dia? Compara o sha256 de cada arquivo listado em `BASE.meta.json` com o arquivo de hoje. */
export function auditarBase(repo, { ler = (p) => (existsSync(p) ? readFileSync(p) : null) } = {}) {
  const meta = ler(path.join(repo, 'services/agente/base/BASE.meta.json'));
  if (!meta) return [];
  let m;
  try { m = JSON.parse(String(meta)); } catch { return []; }
  const mudados = [];
  for (const a of m.arquivos ?? []) {
    const atual = ler(path.join(repo, a.caminho));
    if (atual === null) mudados.push(`${a.caminho} (sumiu)`);
    else if (a.sha256 && sha(atual) !== a.sha256) mudados.push(a.caminho);
  }
  if (!mudados.length) return [];
  return [{
    check: 'base_defasada', gravidade: 'info', alvo: 'services/agente/base', conserto: 'nenhum',
    detalhe: `${mudados.length} arquivo(s) mudaram desde a BASE congelada do Vega (${mudados.slice(0, 5).join(', ')}${mudados.length > 5 ? '…' : ''}). Isso é normal: a BASE só se atualiza em lote, com \`npm run cache:atualizar -w @sintetica/agente\` e um deploy, porque cada atualização esfria o cache uma vez`,
  }];
}

/** Audita todos os prompts do repositório da VPS. */
export function auditarPrompts(repo, { ler = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null), alvos = ALVOS } = {}) {
  const achados = [];
  for (const alvo of alvos) {
    const texto = ler(path.join(repo, alvo.arquivo));
    if (texto === null) continue;
    if (alvo.arquivo.endsWith('.ts')) {
      for (const b of extrairBlocos(texto)) achados.push(...auditarTexto(alvo, b.texto, b.nome));
    } else {
      achados.push(...auditarTexto(alvo, texto));
    }
  }
  return achados;
}

/** Lista de prompts de mensagem achados em `agentes/**` que não estão em ALVOS (para o Gabriel ver o que o Spider ainda não lê). */
export function promptsNaoAuditados(repo, { listar = (d) => (existsSync(d) ? readdirSync(d) : []) } = {}) {
  const conhecidos = new Set(ALVOS.map((a) => a.arquivo));
  const dir = 'agentes/grokbot/frota';
  return listar(path.join(repo, dir)).filter((f) => /PROMPT/i.test(f) && !conhecidos.has(`${dir}/${f}`)).map((f) => `${dir}/${f}`);
}

export { hashCurto };
