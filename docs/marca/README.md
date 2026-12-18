# `docs/marca/` — marca do Vega para quem gera peças

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | O que é |
|---|---|
| `vega-monograma.svg` | monograma do Vega (barra, duas pernas, haste), coordenadas oficiais |
| `vega-mascara.svg` | máscara (contorno, olhos) com o corte lilás `#B1AAE4` |
| `brandbook-referencia.png` | folha anexada nos pedidos ao GPT: monograma, máscara, corte e paleta `#030305 #7C3AED #C084FC #E9D5FF #B1AAE4 #F4F3F0`; refeita por `scripts/pecas/brandbook.py` |

Na tela a marca vem do `VegaMarca` (`packages/vega`). **O Vega vem da logo da Sintetica, mas não é ela** (Gabriel, 2026-10-30): na primeira aparição de cada página o `VegaMarca` abre como o monograma e se transforma no rosto do Vega (máscara, fendas dos olhos e o corte lilás; `POSES_ROSTO` e `CONTORNO_DO_ROSTO` em `geometria-marca.ts`, janela em `abertura-da-pagina.ts`); o monograma parado fica só onde é a marca da empresa (ao lado do nome SINTETICA, `sintetica`). Peça nova do Vega leva a máscara e o corte, não o monograma. Estes arquivos são para geração de imagem e para o Antigravity desenhar ícones vetoriais nas formas exatas.

## Conexões
`docs/integracoes/pecas-visuais.md` (fluxo), `scripts/pecas/brandbook.py`.
