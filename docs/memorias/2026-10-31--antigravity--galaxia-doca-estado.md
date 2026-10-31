# Memória de execução — Sinal de estado na doca das estações de serviço (`vps/galaxia-doca-estado`)

- **Data:** 2026-10-31
- **Agente:** Antigravity (como Distilla)
- **Branch:** `vps/galaxia-doca-estado`
- **MD de execução:** `docs/diario/execucoes/galaxia-posicoes--MD_EXECUCAO.md` (item 1 de "Para a VPS")

## O que foi feito
1. **`apps/painel/features/agentes/frota/DocaDeNaves.tsx`**:
   - Adicionadas as propriedades `estado?: 'ok' | 'degraded' | 'down' | 'unknown' | 'degradado' | 'caido'` e `verificadoEm?: string | null` (mantendo `alerta?: boolean` compatível via `resolverEstadoDaDoca`).
   - Desenhados os três estados da luz da doca estritamente com cores da paleta de `packages/ui/src/styles/tokens.css` (`#34d399`, `#ffcf70`, `#c9a38a`, `#f87171`, `#eaf3ff`, `#6b7789`, `#11151c`, `#0a0a0c`, `#000000`) e com distinção geométrica (Conceito 07 — nunca só cor para dizer estado, sem texto fixo no desenho):
     - `ok`: barra superior contínua e faróis circulares com anel duplo estável;
     - `degraded`: barra superior tracejada e faróis em losango com cadência suave (`.docaLuzDegradada`);
     - `down`: porta trancada (`abre = '0'`), trava em `X` sobre as folhas e faróis de alerta com duplo anel (`.docaLuzCaida`).
   - Garantida leitura em `375 px` (quando `longe` é verdadeiro pela escala da visão geral) aplicando piso em pixels de tela (`px = 1 / Math.max(0.25, nivel.pxPorUnidade)`) e mantendo as três formas (`ok` círculo + anel, `degraded` losango + anel tracejado, `down` círculo + `X`).
   - Adicionado pulso curto (`850 ms`, `[data-pulso-verificacao="true"]`) quando `verificadoEm` muda, desligado quando `prefers-reduced-motion: reduce` está ativo.
2. **`apps/painel/features/agentes/frota/galaxia.module.css`**:
   - Adicionadas as classes `.doca`, `.docaLuzOk`, `.docaLuzDegradada`, `.docaLuzCaida`, `.docaPulsoVerificacao`, `.docaPulsoOnda` e `.docaPulsoOndaInterna`, com `@keyframes` em `opacity`/`transform` e desligamento completo em `@media (prefers-reduced-motion: reduce)`.
3. **`apps/painel/features/agentes/frota/GalaxiaDaFrota.tsx`**:
   - Passados `estado={estado?.status}` e `verificadoEm={estado?.verificadoEm}` para `<DocaDeNaves id={idServico} ... />` nas 5 estações de serviço em órbita da sede.
4. **`apps/painel/tests/unit/galaxia-antigravity.test.tsx`**:
   - Adicionados testes unitários cobrindo os 3 estados (`ok`, `degraded`, `down`) de perto e em 375 px (`longe`), ausência de `<text>` fixo, disparo e encerramento do pulso curto quando `verificadoEm` muda e respeito a `prefers-reduced-motion`.
