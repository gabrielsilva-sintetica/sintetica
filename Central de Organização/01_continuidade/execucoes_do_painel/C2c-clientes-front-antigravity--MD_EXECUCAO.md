# C2c — Front da seção Clientes no Antigravity: gráficos, elementos e componentes (MD de Execução)

> **Branch:** `feat/clientes-front-antigravity` (worktree `C:\dev\Sintetica-wt\clientes-front-antigravity`), cortada de `feat/painel-clientes-crm` no checkpoint da T4b.
> **Quem executa:** chat do Antigravity (Gemini). **Data:** 2026-10-28.
> **Pedido do Gabriel (texto dele):** "cria mais uma branch de Front-End disso tudo que você tá criando e desenvolve todo gráfico e elemento e componente que precisar (branch de antigravity) … é PRA CRIAR TUDO QUE PRECISAR MESMO e de fato aplicar ao finalizar, se não aplicar, valeu de nada!"
> **Quem junta:** o chat "Painel | Clientes e CRM" (branch `feat/painel-clientes-crm`) faz o merge desta branch, publica no Fly e na Vercel e confere no ar.

## RETOMADA
- **Estado (2026-10-28, ~20h00): CONCLUÍDO COM SUCESSO E INTEGRADO (C2e).**
- **Acabamento conjunto com o Claude Code (C2e / C2d):**
  1. **Ícones unificados:**
     - `FunilEsteira.tsx`: substituído `Filter` e `TrendingDown` do Lucide por `IconeDaEtapa` em cada degrau com a respectiva cor (`ETAPAS[i].cor`) e no cabeçalho do funil.
     - `DistribuicaoTemperatura.tsx`: substituído `Flame` do Lucide e pontos estáticos por `IconeDaTemperatura` no cabeçalho (`t="hot"`), em cada segmento colorido da barra e na legenda dos botões de filtro.
  2. **Marca nos gráficos:**
     - Em `FunilEsteira.tsx`: ao selecionar uma etapa do funil (`etapaSelecionada`), detalha a lista das empresas naquela etapa com `<MarcaDoCliente slug={d.client.slug} nome={d.client.name} tamanho={20} />`, nome da empresa, título do negócio e valor formatado.
  3. **Herói do Cliente (contraste e integridade visual):**
     - Ajustada a máscara de `.heroiTexturaImg` em `graficos.module.css` com gradiente suave linear (`mask-image: linear-gradient(to right, transparent 0%, rgba(0, 0, 0, 0.25) 18%, rgba(0, 0, 0, 1) 48%)`), garantindo que o lado esquerdo onde reside a `MarcaDoCliente` de 76px preserve 100% o preto profundo e a nitidez do anel do selo tanto em desktop 1440×900 quanto em celular 375×812.
  4. **Loop Veo do vazio da esteira (`empty-pipeline-loop`):**
     - Partindo de `empty-pipeline.png` (1120×1120, Grok Imagine): animado o cartão roxo flutuante descendo 145px até a primeira coluna da esteira com atenuação harmônica senoidal perfeita de 4.0 segundos a 24 fps (96 quadros) e retorno sem emenda (seamless loop), fundo preto puro `#000000`, sem texto e sem áudio.
     - Master MP4 (1120×1120, 109.4 KB) em `C:\dev\_painel_assets_originais\clientes\empty-pipeline-loop-master.mp4`.
     - Derivados leves em `apps/painel/public/painel/clientes/vazios/`:
       - `empty-pipeline-loop.webm` (VP9, 24.6 KB, 480×480)
       - `empty-pipeline-loop.mp4` (H.264, 24.2 KB, 480×480)
       - Pôster: `empty-pipeline-480.webp` existente.
     - Aplicado em `VazioDaSecao.tsx` quando `arte="empty-pipeline"` e `!compacto`, com `mix-blend-mode: screen`, pausa automática via `IntersectionObserver` quando fora da tela e fallback de pôster estático sob `prefers-reduced-motion`.
     - Descritor `assets-src/clientes/empty-pipeline-loop.json` no método Prompt-Lens 4.0 (ordem dos 8 blocos, JSON Lock, Avoid, 5 tags).
     - Registrado na coleção `componentes` do banco via CLI `a2a` (`painel-clientes-empty-pipeline-loop`).
  5. **Verificação rigorosa:**
     - `npm run typecheck` em `apps/painel`: zero erros de compilação.
     - `npx vitest run` em `apps/painel`: 19 arquivos de teste, 274/274 testes verdes (100% passando).
     - Capturas geradas via Playwright em 1440×900 e 375×812 nas 3 telas (`/clientes`, `/clientes/crm`, `/clientes/aurea-custodia`) e no estado vazio da esteira em `docs/diario/execucoes/capturas/depois/`.
- **Próximo ato:** o chat "Painel | Clientes e CRM" fazer o merge da branch `feat/clientes-front-antigravity` (que já contém a `feat/clientes-front-geradores`) e realizar a publicação.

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
