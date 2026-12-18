# `apps/painel/components/pecas/` — peças visuais geradas por IA, prontas para qualquer tela

<!-- aviso-do-metodo -->
> MÉTODO DO GABRIEL (leia sempre; fonte: [processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md](../../../../processo/08_METODO_DO_LEITOR_E_DOS_AVISOS.md); regras na íntegra: processo/06 e 07)
> 1. Leitura pesada (repositório, banco, Spider, índices, arquivos) NÃO fica na conversa do Vega: vai para o leitor (CLI do Cursor, workers de IA gratuitos pelo navegador como DeepSeek/GPT/Grok, API do Gemini para busca por sentido).
> 2. O leitor não resume: entrega o EXATO: arquivo, link e caminho exatos, o índice do que mais ler, quais toolkits, scripts, máquinas, VMs e workers usar e quais regras seguir.
> 3. O agente repassa aos Diretores e Gerentes só o que cada um precisa, com esse mapa; eles fazem o processamento pesado.
> 6a. NUNCA, NUNCA, JAMAIS, diga que algo funciona ou não funciona sem testar de fato (palavras do Gabriel, 01/11: "Para de pressupor"). Rode o teste real, cite o que observou; sem teste, diga "não testei".
> 7. Método completo (tudo que o Gabriel definiu e está montado): [processo/09_METODO_COMPLETO_DE_EFICIENCIA.md](../../../../processo/09_METODO_COMPLETO_DE_EFICIENCIA.md)
<!-- /aviso-do-metodo -->

| Arquivo | Para quê |
|---|---|
| `catalogo.ts` | catálogo único (`PECAS`, `peca(id)`, tipo `PecaVisual`): imagem parada, loop, quem gerou cada uma, marcas do Vega embutidas. **Peça nova entra só aqui** e a tela passa a usar sem mexer em componente |
| `PecaVisual.tsx` | `PecaNoSvg` (a peça dentro de um SVG: loop WebM com alfa quando existe e o movimento é permitido, imagem parada no resto, `parada` força a imagem) e `useMovimentoReduzidoDoNavegador`; cada vídeo se pausa sozinho fora da tela |

Produção das peças (GPT → Grok / Antigravity → scripts → catálogo): `docs/integracoes/pecas-visuais.md`.

## Conexões
Usado por `features/agentes/frota/GalaxiaDaFrota.tsx`. Arquivos em `public/painel/galaxia/`; descritores em `assets-src/galaxia/`; teste em `tests/unit/pecas-visuais.test.tsx`.
