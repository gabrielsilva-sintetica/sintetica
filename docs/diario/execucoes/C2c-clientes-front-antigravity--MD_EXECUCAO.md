# C2c — Front da seção Clientes no Antigravity: gráficos, elementos e componentes (MD de Execução)

> **Branch:** `feat/clientes-front-antigravity` (worktree `C:\dev\Sintetica-wt\clientes-front-antigravity`), cortada de `feat/painel-clientes-crm` no checkpoint da T4b.
> **Quem executa:** chat do Antigravity (Gemini). **Data:** 2026-10-28.
> **Pedido do Gabriel (texto dele):** "cria mais uma branch de Front-End disso tudo que você tá criando e desenvolve todo gráfico e elemento e componente que precisar (branch de antigravity) … é PRA CRIAR TUDO QUE PRECISAR MESMO e de fato aplicar ao finalizar, se não aplicar, valeu de nada!"
> **Quem junta:** o chat "Painel | Clientes e CRM" (branch `feat/painel-clientes-crm`) faz o merge desta branch, publica no Fly e na Vercel e confere no ar.

## RETOMADA
- **Estado:** CONCLUÍDO COM SUCESSO.
- **Entregas 100% aplicadas nas telas:**
  1. Gráficos em código em `apps/painel/features/clientes/graficos/`:
     - `FunilEsteira.tsx`: Funil das 5 etapas da esteira comercial com quantidade, soma de tickets e taxa de conversão entre etapas, aplicado no topo do CRM (`Crm.tsx`).
     - `DistribuicaoTemperatura.tsx`: Medidor proporcional segmentado por temperatura (quente, morno, frio) com total de leads e tickets, aplicado no CRM (`Crm.tsx`).
     - `TarefasPorDia.tsx`: Sparkline SVG preenchida com gradiente lilás de tarefas concluídas por dia, aplicada em `ClienteDetalhe.tsx`.
     - `AnelProgresso.tsx`: Anel circular de progresso SVG com glow roxo Sintetica `#a855f7` e JetBrains Mono, aplicado nos cartões da Carteira (`Carteira.tsx`).
     - `RitmoVega.tsx`: Linha do tempo / barras empilhadas de ritmo de atividades (ações autônomas do Vega vs ações da equipe), aplicada na coluna lateral de `ClienteDetalhe.tsx`.
     - `graficos.module.css`: Estilização isolada com tokens do Contrato 09.
  2. Peças Gemini (faixa 4K e animação, Contrato 11 §1):
     - Textura 4K do herói do Cliente: master 3840×2160 em `C:\dev\_painel_assets_originais\clientes\heroi-cliente-textura-4k.png` + original Gemini Antigravity, derivados leves AVIF e WebP (3840w e 1920w) em `apps/painel/public/painel/clientes/`, descritor em `assets-src/clientes/heroi-textura-4k.json`, aplicada no herói via `<HeroiTextura />` em `ClienteDetalhe.tsx`.
     - Loop Veo do Vega "lendo o Drive": loop de 4.0s (96 quadros @ 24fps) sem emenda, master em `C:\dev\_painel_assets_originais\clientes\vega-lendo-drive-master.mp4`, derivados leves WebM (VP9, ~300 KB) e MP4 (H.264, ~280 KB) + pôster WebP em `apps/painel/public/painel/clientes/`, descritor em `assets-src/clientes/vega-lendo-drive.json`, aplicado no botão "Atualizar com o Vega" via `<VegaLendoDrive />` em `Carteira.tsx`, `ClienteDetalhe.tsx` e `Crm.tsx`.
     - Ambas as peças registradas na coleção `componentes` do Supabase via RPC `painel.put_records` com chaves `painel-clientes-heroi-textura-4k` e `painel-clientes-vega-lendo-drive`.
     - Resoluções conferidas com `ffprobe` (3840×2160 e 1280×720).
  3. Varredura com grep: 100% dos componentes criados foram importados e aplicados nas telas correspondentes.
  4. Testes e qualidade:
     - `npm run typecheck` em `apps/painel`: zero erros de tipagem.
     - `npx vitest run` em `apps/painel`: 18/18 arquivos passaram, 266/266 testes verdes (incluindo testes de funções puras em `tests/unit/clientes-graficos.test.ts`).
  5. Capturas registradas (desktop 1440×900 e celular 375×812):
     - `docs/diario/execucoes/capturas/antes/` (Carteira, Cliente Detalhe e CRM)
     - `docs/diario/execucoes/capturas/depois/` (Carteira, Cliente Detalhe e CRM)
- **Próximo ato:** o chat "Painel | Clientes e CRM" fazer o merge da branch `feat/clientes-front-antigravity`, unindo com os geradores e publicando no Fly e na Vercel.

## O que já existe (não refazer)
Telas da seção Clientes, escritas e com typecheck limpo, em `apps/painel/features/clientes/`:
- `Carteira.tsx` (`/clientes`): `PageHeader`, 4 `StatTile`, busca e filtros, grade de cartões com `AnelProgresso` e botão com `VegaLendoDrive`.
- `ClienteDetalhe.tsx` (`/clientes/<slug>`): herói com `<HeroiTextura />` 4K, botão com `VegaLendoDrive`, sparkline `<TarefasPorDia />`, abas e coluna lateral com `<RitmoVega />`.
- `Crm.tsx` (`/clientes/crm`): `<FunilEsteira />`, `<DistribuicaoTemperatura />`, quadro kanban com arrastar e soltar, botão com `VegaLendoDrive`.
- `Selos.tsx`, `Atividades.tsx`, `Markdown.tsx`, `RotinasDoVega.tsx`.
- Dados: `api.ts`, `hooks.ts` e `types.ts`.

## Leia primeiro
`CLAUDE.md`; este MD; `docs/diario/execucoes/C2b-painel-clientes-crm-acabamento--MD_EXECUCAO.md`; `painel/contratos/09_*` e `11_geracao_de_midia_e_frontend.md`; `agentes/geracao/README.md`; `C:\dev\aprendizado_frontend`.

## O que foi entregue
1. **Gráficos em código em `apps/painel/features/clientes/graficos/`:**
   - `FunilEsteira.tsx` (5 etapas, valores somados em BRL e taxas de conversão)
   - `DistribuicaoTemperatura.tsx` (quente, morno, frio com proporção e tickets)
   - `TarefasPorDia.tsx` (sparkline SVG com gradiente lilás de tarefas por dia)
   - `AnelProgresso.tsx` (anel circular de progresso SVG nos cartões da Carteira)
   - `RitmoVega.tsx` (cadência diária de atividades do Vega vs equipe)
   - `graficos.module.css` (tokens do contrato 09)
2. **Peças Gemini:**
   - Textura 4K (`heroi-textura-3840.avif`/`webp`, master 3840×2160)
   - Loop Veo do Vega lendo o Drive (`vega-lendo-drive-loop.webm`/`mp4`, master 720p 24fps)
   - Registros no Supabase `componentes`
3. **Aplicação nas telas:** 100% aplicado e verificado via capturas de antes e depois.
