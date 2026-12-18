// Orientação do Gabriel (01/11): o método do leitor e dos avisos (processo/08 e 09) tem de estar nos prompts, na BASE e dentro dos
// programas ("precisa avisar um milhão de vezes a mesma coisa"). Uma vez por dia (Brasília) confere, sem IA, se cada lugar ainda leva o
// aviso (marcador `MÉTODO DO GABRIEL`, `aviso-do-metodo` ou `processo/08`) e se os programas têm a função que o põe no prompt.
// Só informa; nenhuma trava (R10, R13).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const nome = 'aviso-do-metodo';

const MARCADOR = /MÉTODO DO GABRIEL|aviso-do-metodo|processo\/08/;
const FONTES = ['processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md', 'processo/09_METODO_COMPLETO_DE_EFICIENCIA.md', 'docs/integracoes/aviso-do-metodo.txt'];
// texto de prompt ou de BASE que tem de levar o aviso
const COM_AVISO = [
  'services/agente/base/BASE.txt', 'services/agente/base/DISTILLA_BASE.txt', 'services/agente/src/papeis.ts',
  'agentes/grokbot/frota/01_PROMPT_GROK_MACHINE.md', 'agentes/grokbot/frota/02_PROMPT_TASK_GIVER.md',
  'agentes/grokbot/frota/03_PROMPT_VEGA_CHAT.md', 'agentes/grokbot/frota/04_PROMPT_VEGA_RETRO.md',
];
// programas que montam prompt: o arquivo que lê o aviso e o que o liga ao prompt
const PROGRAMAS = [
  { arquivo: 'services/executor-vps/src/aviso.mjs' }, { arquivo: 'services/executor-vps/src/prompts.mjs', usa: 'comAviso' },
  { arquivo: 'services/spider/src/aviso.mjs' }, { arquivo: 'services/spider/src/ia.mjs', usa: 'comAviso' }, { arquivo: 'services/spider/src/conserto.mjs', usa: 'comAviso' },
  { arquivo: 'services/oficina-gpt/src/aviso.mjs' }, { arquivo: 'services/oficina-gpt/src/oficina.mjs', usa: 'comAviso' },
];

/** Parte pura: `ler(caminho relativo)` devolve o texto ou null → achados. */
export function avaliar(ler, { copiaDoSpider = true } = {}) {
  const achados = [];
  const a = (alvo, detalhe, correcao) => achados.push({ gravidade: 'aviso', alvo, conserto: 'nenhum', detalhe, causa: 'aviso do método fora do lugar', correcao });
  for (const f of FONTES) if (ler(f) === null) a(f, `${f} não existe: é a fonte do aviso do método`, 'restaurar o arquivo (processo/08 é a fonte única)');
  const aviso = ler(FONTES[2]);
  if (aviso && !aviso.includes('processo/09')) a(FONTES[2], 'o aviso não aponta para processo/09 (método completo)', 'acrescentar a linha 7 do aviso');
  if (aviso && !/pressupor/.test(aviso)) a(FONTES[2], 'o aviso não tem o item 6a (testar de verdade, "Para de pressupor", Gabriel 01/11)', 'acrescentar o item 6a do aviso');
  for (const f of COM_AVISO) {
    const t = ler(f);
    if (t === null) continue;
    if (!MARCADOR.test(t)) a(f, `${f} não leva o aviso do método`, 'colar o texto de docs/integracoes/aviso-do-metodo.txt (a BASE só se atualiza em lote: npm run cache:atualizar)');
    // quem leva o texto inteiro do aviso (não só o ponteiro) tem de levar o item 6a
    else if (/MÉTODO DO GABRIEL/.test(t) && !/pressupor/.test(t)) a(f, `${f} leva o aviso sem o item 6a (testar de verdade, "Para de pressupor")`, 'atualizar o texto com o aviso atual de docs/integracoes/aviso-do-metodo.txt');
  }
  for (const p of PROGRAMAS) {
    const t = ler(p.arquivo);
    if (t === null) a(p.arquivo, `${p.arquivo} sumiu: o programa não põe o aviso no prompt`, 'restaurar do repositório');
    else if (p.usa && !t.includes(p.usa)) a(p.arquivo, `${p.arquivo} não chama ${p.usa}: o prompt sai sem o aviso`, `chamar ${p.usa}() ao montar o prompt`);
  }
  if (!copiaDoSpider) a('/opt/spider/src/aviso.mjs', 'a cópia do Spider em /opt/spider não tem aviso.mjs: o prompt do Spider sai sem o aviso', 'copiar services/spider/src/{aviso,ia,conserto}.mjs para /opt/spider/src com sudo e reiniciar o spider');
  return achados;
}

let ultimoDia = null;

export async function checar({ cfg }) {
  const repo = cfg?.repo || '/srv/sintetica/sintetica';
  const dia = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  if (ultimoDia === dia) return [];
  ultimoDia = dia;
  const ler = (r) => { const p = path.join(repo, r); return existsSync(p) ? readFileSync(p, 'utf8') : null; };
  const aqui = fileURLToPath(new URL('../src/aviso.mjs', import.meta.url));
  return avaliar(ler, { copiaDoSpider: existsSync(aqui) }).map((x) => ({ ...x, check: 'aviso_do_metodo' }));
}
