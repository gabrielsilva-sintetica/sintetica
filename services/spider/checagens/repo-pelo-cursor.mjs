// Regra do Gabriel (31/10): "TODAS as buscas de repositório, leituras, reorganizações, merge, commits, pushes.... tudo que envolve
// repositório ... será através do Cloud Cursor e do Origin, SEMPRE que possível". Conta, em 24 h, as voltas do Vega e do Distilla
// que leram repositório direto (ferramentas do GitHub, arquivo entrando no modelo) contra as que foram pelo Cloud Cursor
// (`painel.repo_pelo_cursor_uso`). Só informa; nenhuma trava (R10, R13). Critério desta checagem (ajustável): o aviso sai
// quando as leituras diretas passam das feitas pelo Cloud Cursor.
export const nome = 'repo-pelo-cursor';

/** Parte pura: uso de 24 h → achados. */
export function avaliar(uso) {
  if (!uso) return [];
  const direto = Number(uso.direto ?? 0);
  const cursor = Number(uso.pelo_cursor ?? 0);
  if (direto === 0 || direto <= cursor) return [];
  const conversas = Array.isArray(uso.conversas_diretas) ? uso.conversas_diretas.length : 0;
  return [{
    gravidade: 'aviso', alvo: 'repo_pelo_cursor', conserto: 'nenhum',
    detalhe: `nas últimas ${uso.horas ?? 24} h o Vega leu repositório direto ${direto} vez(es) (${conversas} conversa(s)) e pelo Cloud Cursor ${cursor}: a regra do Gabriel de 31/10 manda repositório pelo Cloud Cursor ou pelo Origin sempre que possível`,
    causa: `ferramentas diretas: ${JSON.stringify(uso.por_ferramenta ?? {})}`,
    correcao: 'conferir as conversas listadas em conversas_diretas; leitura grande, busca e contexto vão por repo_pelo_cursor (modo ler)',
  }];
}

export async function checar({ rpc }) {
  let uso;
  try { uso = await rpc('repo_pelo_cursor_uso', { p: { horas: 24 } }); } catch { return []; }
  return avaliar(uso);
}
