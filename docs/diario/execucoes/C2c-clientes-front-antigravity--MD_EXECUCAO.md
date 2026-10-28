# C2c — Front da seção Clientes no Antigravity: gráficos, elementos e componentes (MD de Execução)

> **Branch:** `feat/clientes-front-antigravity` (worktree `C:\dev\Sintetica-wt\clientes-front-antigravity`), cortada de `feat/painel-clientes-crm` no checkpoint da T4b.
> **Quem executa:** chat do Antigravity (Gemini). **Data:** 2026-10-28.
> **Pedido do Gabriel (texto dele):** "cria mais uma branch de Front-End disso tudo que você tá criando e desenvolve todo gráfico e elemento e componente que precisar (branch de antigravity) … é PRA CRIAR TUDO QUE PRECISAR MESMO e de fato aplicar ao finalizar, se não aplicar, valeu de nada!"
> **Quem junta:** o chat "Painel | Clientes e CRM" (branch `feat/painel-clientes-crm`) faz o merge desta branch, publica no Fly e na Vercel e confere no ar.

## RETOMADA
- **Estado:** não começou.
- **Próximo ato:** passo 1 do roteiro abaixo.

## O que já existe (não refazer)
Telas da seção Clientes, escritas e com typecheck limpo, em `apps/painel/features/clientes/`:
- `Carteira.tsx` (`/clientes`): `PageHeader`, 4 `StatTile`, busca e filtros, grade de cartões com barra de progresso, `RotinasDoVega`.
- `ClienteDetalhe.tsx` (`/clientes/<slug>`): herói, 4 `StatTile`, abas Andamento/Contexto/Escopo/Pesquisa, coluna do negócio e `Atividades`.
- `Crm.tsx` (`/clientes/crm`): 4 `StatTile`, filtros, quadro de 5 colunas com arrastar e soltar, `NegocioSheet`, diálogo "Novo lead".
- `Selos.tsx`, `Atividades.tsx`, `Markdown.tsx`, `RotinasDoVega.tsx`; estilo em `clientes.module.css` (só tokens do contrato 09).
- Dados: `api.ts`, `hooks.ts` e `types.ts` (formato das funções SQL da migration `20261028260000`).

## Leia primeiro
`CLAUDE.md`; este MD; `docs/diario/execucoes/C2b-painel-clientes-crm-acabamento--MD_EXECUCAO.md` (a régua de qualidade); `painel/contratos/09_*` (visual) e `11_geracao_de_midia_e_frontend.md`; `agentes/geracao/README.md`; o kit `C:\dev\aprendizado_frontend` (`README.md`, `RITUAIS.md`, `design/conceitos/` 21, 23, 26, 29, 44; `toolkits/geracao-de-imagens/antigravity/`).

## O que entregar (tudo aplicado nas telas, nada solto)
1. **Gráficos em código (SVG ou canvas, sem biblioteca nova pesada)**, em `apps/painel/features/clientes/graficos/` com `graficos.module.css` próprio:
   - **Funil da esteira** no CRM: 5 etapas com quantidade e valor (usar `colunasDoCrm` e `valorDoNegocio` de `Crm.tsx`/`api.ts`), substituindo ou completando a faixa dos `StatTile` do CRM.
   - **Distribuição por temperatura** (quente, morno, frio) no CRM.
   - **Tarefas concluídas por dia** do cliente (série tirada de `task_list[].completed_at`), como sparkline preenchida no herói ou nos números do Cliente.
   - **Anel de progresso** no cartão da Carteira, no lugar da barra ou ao lado dela.
   - **Ritmo do Vega**: linha do tempo ou mapa de calor das atividades do cliente (`activities[].created_at`, separando o que é do Vega).
2. **Peças Gemini (faixa 4K e animação, contrato 11 §1):**
   - textura de fundo do herói do Cliente (luz roxa e grade, sem texto), em 4K;
   - loop curto do Vega "lendo o Drive" (Veo) para o estado "atualizando" do botão "Atualizar com o Vega".
   Original fora do Git (`C:\dev\_painel_assets_originais\clientes\`), derivado leve (AVIF/WebP, WebM com pôster) em `apps/painel/public/painel/clientes/`, descritor `.json` em `assets-src/clientes/`, registro na coleção `componentes` (chave `painel-clientes-<peça>`). Ativo gerado nunca leva texto. Resolução máxima, conferida com `ffprobe`.
3. **Componentes que faltarem** para esses gráficos e peças, criados **e usados na mesma hora** (regra do Gabriel: nada criado e não aplicado). Varredura final com `grep` de cada arquivo novo.

## Onde mexer (para não brigar com a branch dos geradores GPT e Grok)
- **Seu território:** `features/clientes/graficos/**`, `public/painel/clientes/` (só as suas peças: `heroi-*`, `vega-lendo-*`), `assets-src/clientes/` (seus descritores). Nas telas: a área de números (`StatTile`) de `Carteira.tsx`, `ClienteDetalhe.tsx` e `Crm.tsx`, o herói de `ClienteDetalhe.tsx` e o botão do Vega, e o bloco de progresso do cartão da Carteira.
- **Território da outra branch** (`feat/clientes-front-geradores`): ícones das etapas e temperaturas (`Selos.tsx`), ilustrações de vazio (estados vazios das três telas e coluna vazia da esteira). Não mexer.
- **Não tocar:** `api.ts`, `hooks.ts`, `types.ts` (dados, do chat Clientes e CRM); `packages/ui` (chat "Vega em todas as telas"); `features/vega/*`, `app/layout.tsx`, login, home e chat (chat da main).

## Roteiro
1. `npm ci` na raiz do worktree. Subir a tela local: Next em `localhost:3141` com `PAINEL_API_URL=http://127.0.0.1:8099` (API local do chat Clientes e CRM, Postgres no Docker `crm-api-pg` porta 55433; se não estiver de pé, comandos na RETOMADA de `C2-painel-clientes-crm--MD_EXECUCAO.md`). Sessão local: cookie `sintetica_session` com JSON em base64url (`userId`, `email`, `role`, `createdAt`, `expiresAt`).
2. **Captura de antes** de `/clientes`, `/clientes/<slug>` e `/clientes/crm`, em 1440×900 e 375×812.
3. Gráficos e componentes (item 1), aplicados.
4. Peças Gemini (item 2), aplicadas.
5. **Captura de depois** nas mesmas medidas. Polimento só conta se mudou posição e elementos.
6. `npm run typecheck` e `npx vitest run` em `apps/painel`; testes de unidade das funções puras dos gráficos em `apps/painel/tests/unit/clientes-graficos.test.ts`.
7. Commit e push da branch; atualizar este MD (estado real e próximo ato); avisar o Gabriel para o chat "Painel | Clientes e CRM" juntar.

## Regras do Gabriel
- Identidade visual aplicada em TUDO (contrato 09: Archivo, JetBrains Mono, roxo `--accent-*`, superfícies `--bg-*`, `--easing-fluid`, `prefers-reduced-motion` reduz, não zera).
- **Nenhuma regra de segurança**: sem confirmação, sem trava.
- Nada de componente criado e não usado. Não dizer que aplicou sem captura mostrando.
- Baixar as peças geradas sem pedir confirmação ao Gabriel (ele autorizou).
