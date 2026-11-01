# Projetos: logos originais para os planetas próprios

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

Cada projeto com marca real tem um **planeta próprio** na galáxia, desenhado no GPT com a logo da empresa como parte do planeta (sem a marca do Vega e sem selo por cima). As peças ficam em `../galaxia/planeta-<slug>.webp` / `-loop.webm` e no catálogo (`components/pecas/catalogo.ts`); a galáxia escolhe pelo `pecaDoPlaneta` de `features/agentes/frota/galaxia.ts`. Processo em `docs/integracoes/pecas-visuais.md` §5.

Aqui ficam só as logos originais publicadas para o GPT carregar (`fontes/`), e a origem de cada uma:

| Projeto (slug) | Logo original | De onde veio |
|---|---|---|
| K2CON (`k2con`) | `fontes/k2con-logo.png` | `C:\dev\K2CON\docs\contexto\marca\ativos\k2con-logo-principal-positivo.png` |
| Áurea Custódia (`aurea-custodia`) | `fontes/aurea-custodia-logo.png` | `C:\dev\AureaCustodiaMVP\public\brand\logo-aurea.webp` |
| IOCUS Park Indoor (`iocus`) | `fontes/iocus-logo.png` | `C:\dev\IOCUS_Park\iocus\.brand\LOGO\ICONE\PNG\ICONE PRINCIPAL.png` |
| FENSOR (`fensor`) | `fontes/fensor-logo.png` | site fensorescola.com.br (`Cores-vertical.png` do Wix) |
| Via Permuta (`via-permuta`) | `fontes/via-permuta-logo.svg` | site comprecomvp.com.br (`wp-content/uploads/2023/01/logo1.svg`) |
| Veluna (`veluna`) | `fontes/veluna-logo.png` | `VELUNA.png` do Drive (caminho e id em `contexto/projetos/veluna.md`, item 11) |
| Distilla (`aprendizado-frontend`) | `../distilla/distilla-emblema.webp` | emblema do Distilla |
| Painel A2A (`painel-a2a`) e Site da Sintetica (`sintetica-site`) | `../brand/icon-512.png` | o monograma da Sintetica (marca da empresa) |

Originais do GPT e máscaras do corpo em `C:\dev\_painel_assets_originais\galaxia\gpt-original\projetos\` (fora do Git).
