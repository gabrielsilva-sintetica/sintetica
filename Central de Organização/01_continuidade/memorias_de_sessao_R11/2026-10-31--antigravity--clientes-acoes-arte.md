# Memória — Peças das ações do Vega e do Radar do CRM (`vps/clientes-acoes-arte`)

- **Data:** 2026-10-31
- **Agente:** Antigravity (modo Distilla) na VPS (`worktree /srv/sintetica/pedidos/94454bd9`, branch `vps/clientes-acoes-arte`)
- **MD de execução:** `docs/diario/execucoes/C2h-clientes-campos--MD_EXECUCAO.md` (seção "Para a VPS", item 1)

## O que foi entregue
1. **10 ícones-ilustração em `apps/painel/public/clientes/acoes/*.webp`** (512×512 RGBA, sem texto, fundo transparente com `alpha=0` nos cantos e corpo vítreo `#111114` preservado):
   - Seis ações do Vega (`ACOES_DO_VEGA`): `pesquisa.webp`, `follow-up.webp`, `reuniao.webp`, `proposta.webp`, `referencia.webp`, `decisor.webp`.
   - Quatro faixas do Radar do CRM (`FAIXAS`): `vencido.webp`, `parado.webp`, `tarefa-vencida.webp`, `sem-decisor.webp`.
2. **Componentes e aplicação na tela:**
   - `apps/painel/features/clientes/pecas/Icones.tsx`: exporta `ARQUIVO_DA_ACAO`, `ARQUIVO_DA_FAIXA`, `IconeDaAcao` e `IconeDaFaixaDoRadar`.
   - `apps/painel/features/clientes/NegocioSheet.tsx`: substitui os ícones genéricos do Lucide em `ICONE_DA_ACAO` por `IconeDaAcao`.
   - `apps/painel/features/clientes/RadarDoCrm.tsx`: substitui os ícones do Lucide nas 4 faixas por `IconeDaFaixaDoRadar` e nos botões de ação por `IconeDaAcao`.
   - `apps/painel/features/clientes/clientes.module.css` e `pecas/pecas.module.css`: moldura luminosa em `.acaoIcone` e `.radarIcone`, escala de leitura em 375 px (`@media (max-width: 760px)`) e respeito a `prefers-reduced-motion: reduce`.
3. **Documentação e testes:**
   - Descritor completo com os 10 prompts PromptLens de 8 blocos em `assets-src/clientes/acoes-vega-e-radar.json`.
   - READMEs em `apps/painel/public/clientes/README.md` e `apps/painel/public/clientes/acoes/README.md`.
   - Teste unitário em `apps/painel/tests/unit/clientes-pecas.test.tsx` validando a renderização e a presença dos 10 arquivos `.webp`.

## Achado técnico (para o Spider e o Distilla)
- O `fonte_quadrada.py` original usa `CORPO = 5` com erosão de 0,3% para naves e planetas sólidos; em ícones-ilustração com halo neon externo suave (luminância 6..30 fora do traço), isso torna o halo opaco (`alfa = 255`) e cria borda escura quando visto sobre fundo claro.
- **Solução replicável:** detectar o interior fechado do vidro fumê (`#111114`) por flood-fill externo na barreira do traço brilhante (`lum > 70`) ou máscara geométrica do corpo (`alpha = 235`), e no halo externo usar `glow_a = (max(R,G,B) - 12) * 255 / (255 - 12)` com cor desmultiplicada (`RGB * 255 / max(R,G,B)`).
- Quando 5 subagentes `image-generator` chamaram `gemini-3.1-flash-image` simultaneamente, após 8 chamadas a conta atingiu `429 RESOURCE_EXHAUSTED` (janela de ~4h12m). As 4 peças restantes foram sintetizadas em 2048×2048 → 512×512 no mesmo estilo geométrico-vítreo (Contrato 11 §1: código/vizinho quando a cota esgota, sem travar a entrega).
