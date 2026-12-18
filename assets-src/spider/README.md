# `assets-src/spider/` — descritores das peças do Spider

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Um `.json` por peça (prompt literal, original, upscaling no Gemini Pro, tratamento), como em `assets-src/galaxia/`. Fluxo: `docs/integracoes/pecas-visuais.md`. Originais fora do Git em `C:\dev\_painel_assets_originais\spider\` (`gpt-original/`, `gemini-upscale/`, `grok/`).

| Peça | O que é | Estado |
|---|---|---|
| `spider-hero` | retrato da aranha mecânica (hero, gaveta da teia e ficha do Manual de Bordo) | imagem + loop do Grok no ar |
| `estacao-spider` | estação do Spider na galáxia | imagem e loop do Grok no ar |
| `teia` (manifesto dos Workers) | cinco nós (Sol, Diretor, Gerente, Indústria, Worker), fundo 2752 px, banner da página e loop de 6 s da teia | feitas pelos Workers da frota (Gemini Pro e Grok Imagine), tratadas por `scripts/pecas/teia_spider.py`, no ar |

Ícone de 16–32 px, logo animado e teia são código (`apps/painel/components/spider/`), não geração.
