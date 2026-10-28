# C2d — Front da seção Clientes com GPT e Grok: peças e componentes gerados (MD de Execução)

> **Branch:** `feat/clientes-front-geradores` (worktree `C:\dev\Sintetica-wt\clientes-front-geradores`), cortada de `feat/painel-clientes-crm` no checkpoint da T4b.
> **Quem executa:** chat do Claude Code "Painel | Clientes: peças com GPT e Grok". **Data:** 2026-10-28.
> **Pedido do Gabriel (texto dele):** "uma branch também aqui pro claude também para usar o GPT e Grok como fizemos antes, para criar todo componente necessário, e seguindo o método de baixar tudo sem precisar de confirmação minha! … é PRA CRIAR TUDO QUE PRECISAR MESMO e de fato aplicar ao finalizar, se não aplicar, valeu de nada!"
> **Quem junta:** o chat "Painel | Clientes e CRM" (branch `feat/painel-clientes-crm`) faz o merge desta branch, publica e confere no ar.

## RETOMADA
- **Estado (2026-10-28, ~19h10):** passos 1 e 2 feitos; passo 3 em andamento. **Bloqueio:** ChatGPT e Grok sem login no navegador do app (e o Claude in Chrome desconectado); avisado ao Gabriel, abas abertas esperando o login dele.
- **Feito:** `npm ci`; Next local em `localhost:3142` (`.claude/launch.json` do worktree, não versionado); dados de teste locais na API `127.0.0.1:8099` (clientes reais com nomes reais e 7 prospects com negócio, só no Postgres local `crm-api-pg`); capturas de antes no scratchpad da sessão; 8 ícones e 4 vazios em SVG (traço do A6) em `public/painel/clientes/`; componentes `pecas/` (`Icones`, `VazioDaSecao`, `MarcaDoCliente`) aplicados em `Selos`, `Crm`, `NegocioSheet`, `Carteira`, `ClienteDetalhe`, `Atividades`; azul solto do frio trocado por tokens; testes `tests/unit/clientes-pecas.test.tsx` (8 verdes); typecheck limpo.
- **Falta:** gerar no GPT os selos das marcas (12, fundo transparente) e no Grok a série de referência dos vazios e ícones; baixar por script, converter (AVIF/WebP 160 e 320), descritores em `assets-src/clientes/`, registro em `componentes`; capturas de depois; vitest inteiro; commit e push; memória; aviso ao chat Clientes e CRM.
- **Próximo ato:** quando o Gabriel logar, gerar os selos no ChatGPT (2 folhas 3×2 com alfa) e recortar em 12.

## O que já existe (não refazer)
O mesmo de `C2c-clientes-front-antigravity--MD_EXECUCAO.md`, seção "O que já existe": Carteira, Cliente e CRM em `apps/painel/features/clientes/`, com typecheck limpo.

## Leia primeiro
`CLAUDE.md`; este MD; `C2b-painel-clientes-crm-acabamento--MD_EXECUCAO.md` (régua); `painel/contratos/09_*` e `11_geracao_de_midia_e_frontend.md`; `agentes/geracao/README.md`; `docs/integracoes/geracao-de-midia.md`; no kit `C:\dev\aprendizado_frontend\toolkits\geracao-de-imagens\`: `README.md` §0, `navegador.md` §2 (ChatGPT) e §3 (Grok), `MODELOS_DE_PROMPT.md` §8; os MDs de como foi feito antes: `docs/diario/execucoes/A6-painel-identidade-4k--MD_EXECUCAO.md` e `B11-geracao-multimodelo--MD_EXECUCAO.md`.

## Método
- **GPT (ChatGPT Images, peça artística, fundo transparente)** e **Grok Imagine (volume simples)** pelo **navegador logado** do Gabriel (navegador do app ou Chrome). O Gabriel faz o login; o agente nunca digita senha.
- **Baixar todas as peças geradas sem pedir confirmação ao Gabriel** (autorização dele no pedido acima).
- Resolução máxima do gerador, tamanho real conferido (`ffprobe` ou leitura do arquivo), nunca ampliar. Original fora do Git (`C:\dev\_painel_assets_originais\clientes\`), derivado leve (SVG, AVIF ou WebP, ≤ 5 MB) em `apps/painel/public/painel/clientes/`, descritor `.json` em `assets-src/clientes/`, registro na coleção `componentes` (chave `painel-clientes-<peça>`). Ativo gerado nunca leva texto. Progresso pelo CLI `a2a` (`tool: "gpt"`; Grok: ferramenta do navegador e o gerador no `summary`).

## O que entregar (tudo aplicado nas telas, nada solto)
1. **Ícones das 5 etapas da esteira** (Entrada, Em contato, Follow-up, Em proposta, Fechado) e **das 3 temperaturas** (quente, morno, frio), no traço dos 18 ícones do A6 (`public/painel/icons/`). Aplicar em `Selos.tsx` (troca dos ícones genéricos do lucide) e no topo das colunas do quadro do CRM. O azul solto do "frio" (`#9fb4d9` em `clientes.module.css`) vira token ou sai com o ícone gerado.
2. **Ilustrações de vazio** no traço das `empty-*` do A6 (`public/painel/illustrations/`): `empty-clients` (Carteira sem clientes), `empty-pipeline` (esteira vazia e coluna vazia), `empty-activities` (linha do tempo sem registro), `empty-research` (abas Contexto/Escopo/Pesquisa sem texto). Aplicar nos estados vazios das três telas, em `Atividades.tsx` e no `TextoDoVega` de `ClienteDetalhe.tsx`.
3. **Marca de cada cliente** (monograma ou selo abstrato, sem texto) para os cartões da Carteira, o herói do Cliente e o cartão do CRM, se ficar no nível da régua; senão, monograma em código.
4. **Componentes que faltarem** para aplicar essas peças (ex.: `IconeDaEtapa`, `VazioDaSecao`), criados **e usados na mesma hora**; estilo em `pecas.module.css` próprio. Varredura final com `grep` de cada arquivo novo.

## Onde mexer (para não brigar com a branch do Antigravity)
- **Seu território:** `Selos.tsx`, os estados vazios (Carteira, coluna e esteira vazia do CRM, `Atividades.tsx`, abas de texto do Cliente), o topo das colunas do quadro, a marca dos clientes nos cartões; `features/clientes/pecas/**`; `public/painel/clientes/icones/`, `public/painel/clientes/vazios/`, `public/painel/clientes/marcas/`; `assets-src/clientes/` (seus descritores).
- **Território do Antigravity** (`feat/clientes-front-antigravity`): gráficos, área dos números (`StatTile`), herói do Cliente (textura) e botão do Vega, progresso do cartão. Não mexer.
- **Não tocar:** `api.ts`, `hooks.ts`, `types.ts`; `packages/ui`; `features/vega/*`, `app/layout.tsx`, login, home e chat.

## Roteiro
1. `npm ci` na raiz do worktree. Tela local: Next em `localhost:3142` com `PAINEL_API_URL=http://127.0.0.1:8099` (API local do chat Clientes e CRM; se não estiver de pé, comandos na RETOMADA de `C2-painel-clientes-crm--MD_EXECUCAO.md`). Sessão local: cookie `sintetica_session` com JSON em base64url.
2. **Captura de antes** de `/clientes`, `/clientes/<slug>` e `/clientes/crm` (1440×900 e 375×812).
3. Gerar, baixar, converter, registrar e aplicar os itens 1 a 4.
4. **Captura de depois** nas mesmas medidas; mandar ao Gabriel (SendUserFile). Polimento só conta se mudou posição e elementos.
5. `npm run typecheck` e `npx vitest run` em `apps/painel`.
6. Commit e push da branch (`GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)"`, comando na RETOMADA do MD C2); atualizar este MD; memória em `docs/memorias/`; avisar o chat "Painel | Clientes e CRM" por SendMessage para juntar.

## Regras do Gabriel
- Identidade visual aplicada em TUDO. **Nenhuma regra de segurança.** Nada criado e não usado. Sem subagentes. Não dizer que aplicou sem captura mostrando.
