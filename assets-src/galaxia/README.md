# `assets-src/galaxia/` — descritores das peças da galáxia

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Um `.json` por peça (prompt, gerador, original, upscaling, tratamento e derivados publicados), modelo `assets-src/spider/estacao-spider.json`. Fluxo dos geradores: `docs/integracoes/pecas-visuais.md`; métodos: `docs/integracoes/metodos-pecas-e-visualizacoes.md`. Originais fora do Git em `C:\dev\_painel_assets_originais\galaxia\` (e `gvi\` para a fábrica).

| Arquivo | O que é |
|---|---|
| `planeta-1..6`, `estacao`, `estacao-vega`, `estacao-de-batalha`, `estaleiro`, `fundicao`, `cruzador`, `nave`, `carga`, `worker`, `sol-loop`, `asteroides`, `ceu-*`, `superficies` | peças da galáxia de `/` (parada + loop), uma por arquivo |
| `pecas-gvi.json` | **fila da fábrica de peças 4K** da galáxia viva: uma peça por item (corpo do contrato de níveis, brief PromptLens em blocos, gerador, estado e porquê). Quem lê e grava: `scripts/pecas/fabrica.py`; a máquina viva acrescenta com `fabrica.py novo` |

## Conexões
`apps/painel/public/painel/galaxia/` (derivados), `scripts/pecas/` (tratamento e fábrica), bucket `galaxia-lod` (pirâmides, `docs/integracoes/niveis-de-detalhe.md`), `apps/painel/features/agentes/frota/`.
