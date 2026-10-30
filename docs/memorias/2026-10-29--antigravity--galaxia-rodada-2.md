# Galáxia da frota no painel A2A — Rodada 2: céu em camadas, ícones vetoriais e refinamento mobile — memória do agente

- **Data:** 2026-10-29 · **Agente:** antigravity · **Projeto/branch:** `feat/frota-front-antigravity` (worktree `C:\dev\Sintetica-wt\frota-antigravity`)

## 1. Estado em uma tela
A segunda rodada paralela da Galáxia da Frota foi concluída com sucesso:
- **Ícones vetoriais das peças (`IconeDaPeca.tsx`):** Construídos a partir das coordenadas geométricas oficiais de `docs/marca/vega-monograma.svg` e `docs/marca/vega-mascara.svg`. Cobrem com alta nitidez (12 a 32 px) as 6 peças espaciais (`sol`, `estacao-de-batalha`, `estacao-vega`, `estacao`, `lua`, `nave`) e fallback para planetas. Aplicados no `MapaDeSistemas.tsx` (nós de sistemas e legenda) e no `CartaoFlutuante.tsx` (ao lado do nome do agente).
- **Céu em camadas com paralaxe (`CeuDaGalaxia.tsx`):** 3 camadas WebP 2048×2048 emendáveis e com transparência geradas em `public/painel/galaxia/ceu/` (`ceu-fundo.webp`, `ceu-nebulosa.webp` e `ceu-perto.webp`), movidas via `transform: translate3d` com fatores de paralaxe `0.15`, `0.35` e `0.70`, sem custo quando paradas e com fallback estático em movimento reduzido.
- **Refinamento mobile e cartão flutuante:** Clamping no `CartaoFlutuante.tsx` impedindo que ele vaze da tela; `PainelLateralDoProjeto.tsx` adaptado como gaveta de baixo (bottom sheet drawer com puxador `.puxadorGaveta`); `MapaDeSistemas.tsx` posicionado de forma a nunca sobrepor o Sol central nem as estações de batalha.
- **Prompt-Lens:** Descritores JSON gerados em `assets-src/galaxia/` para as 3 camadas do céu com os 8 blocos padronizados.
- **Testes e build:** Typecheck limpo (0 erros), 348 testes passando no Vitest (30 arquivos, incluindo `icone-da-peca.test.tsx`), build Next.js com 23/23 páginas estáticas e capturas conferidas em `docs/diario/execucoes/capturas/d1c/`.

## 2. Decisões e o porquê
- **Ícones em SVG manual vs Raster em miniaturas:** Abaixo de 28px, imagens raster viram borrão comprimido. Desenhar os vetores preservando os ângulos exatos das pernas do monograma e a curvatura da máscara Vega garante máxima legibilidade a 12-16px.
- **Paralaxe com camadas CSS independentes e GPU `translate3d`:** Evita recálculos de canvas ou repaints constantes do SVG. O deslocamento (`pan`) e `zoom` apenas alteram o transform CSS das 3 camadas div.
- **Manchas de nebulosa $\le 15\%$:** Geradas com ruído harmônico toroidal periódico para garantir seamless looping infinito e transparência etérea que não concorre com os elementos interativos.

## 3. O que aprendi (armadilhas, comandos, caminhos)
- **Periodicidade toroidal em geração de texturas:** Para que a imagem 2048x2048 emende perfeitamente ao ser repetida no CSS (`background-repeat: repeat`), todo o ruído de fundo e coordenadas de partículas devem ser mapeados via coordenadas modulares `(x + dx) % 2048, (y + dy) % 2048` e funções trigonométricas com períodos inteiros.
- **Mapeamento de papéis de agentes da frota:** O campo de identificação de bots na frota é `papel` (`task_bot`, `machine`, `task_giver`, etc.), e não `tarefa`.

## 4. Como continuar (próximos passos exatos)
1. Fazer commit e push das alterações da Rodada 2 na branch `feat/frota-front-antigravity`.
2. Notificar Claude Code para realizar a junção na `main` e disparar a rodada 3 (quando os loops de vídeo do Grok estiverem integrados).

## 5. Pendências e riscos
- Nenhuma pendência técnica. Todos os testes passam e a branch está pronta para merge.

## 6. Ligações
- `docs/diario/execucoes/D1b-frota-front-antigravity--MD_EXECUCAO.md`
- `docs/diario/execucoes/D1c-prompt-antigravity-galaxia-rodada-2.md`
- `apps/painel/components/pecas/IconeDaPeca.tsx`
- `apps/painel/features/agentes/frota/CeuDaGalaxia.tsx`
- `assets-src/galaxia/ceu-fundo.json`
- `assets-src/galaxia/ceu-nebulosa.json`
- `assets-src/galaxia/ceu-perto.json`
