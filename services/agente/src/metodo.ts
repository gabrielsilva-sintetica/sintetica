// Método do leitor e dos avisos repetidos (palavras do Gabriel, 01/11/2026). Fonte única: processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md.
// O texto abaixo é cópia exata de docs/integracoes/aviso-do-metodo.txt (um teste confere). Entra no começo da BASE do Vega e do
// Distilla, no começo do PAPEL de cada camada e em todo pacote que o agente manda a Diretor, Gerente, Cursor ou VPS.
// Constante fixa: não varia por conversa, então não mexe no cache.

export const AVISO_DO_METODO = `MÉTODO DO GABRIEL (leia sempre; fonte: processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md; regras na íntegra: processo/06 e 07)
1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
4. Código antes de IA; terceirizar com a frota (L6); repositório pelo Cloud Cursor/Origin (L8); teste de fluxo sem modelo (L7).
5. Modelos: Vega e Edwin Haiku 5.5 médio; Distilla Sonnet 5.5 médio; Spider Sonnet 5.5 baixo; consultar_opus Opus 5.5 baixo; scout e worker Haiku baixo.
6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
6. Nunca criar regra que o Gabriel não falou (R13). Seguir isto em toda tarefa, sempre.
7. Método completo (tudo que o Gabriel definiu e está montado): processo/09_METODO_COMPLETO_DE_EFICIENCIA.md`;

/** Põe o aviso na frente de um texto que vai a outro agente; `max` limita o total (o aviso fica inteiro, o pedido é cortado). */
export function comAviso(texto: string, max?: number): string {
  if (texto.startsWith(AVISO_DO_METODO)) return texto;
  const sobra = max === undefined ? texto.length : Math.max(0, max - AVISO_DO_METODO.length - 2);
  return `${AVISO_DO_METODO}\n\n${texto.slice(0, sobra)}`;
}
