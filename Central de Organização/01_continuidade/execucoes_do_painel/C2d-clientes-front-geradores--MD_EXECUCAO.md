# C2d — Front da seção Clientes com GPT e Grok: peças e componentes gerados (MD de Execução)

> **Branch:** `feat/clientes-front-geradores` (worktree `C:\dev\Sintetica-wt\clientes-front-geradores`), cortada de `feat/painel-clientes-crm` no checkpoint da T4b.
> **Quem executa:** chat do Claude Code "Painel | Clientes: peças com GPT e Grok". **Data:** 2026-10-28.
> **Pedido do Gabriel (texto dele):** "uma branch também aqui pro claude também para usar o GPT e Grok como fizemos antes, para criar todo componente necessário, e seguindo o método de baixar tudo sem precisar de confirmação minha! … é PRA CRIAR TUDO QUE PRECISAR MESMO e de fato aplicar ao finalizar, se não aplicar, valeu de nada!"
> **Quem junta:** o chat "Painel | Clientes e CRM" (branch `feat/painel-clientes-crm`) faz o merge desta branch, publica e confere no ar.

## RETOMADA
- **Estado (2026-10-28, ~19h45): FEITO, commitado e com push.** A branch C2c do Antigravity já está juntada nesta (merge `755d81f`). Typecheck limpo; vitest 274/274. Pronta para o merge do chat "Painel | Clientes e CRM".
- **Entregue e aplicado nas três telas:**
  - **12 selos de marca** gerados no ChatGPT Images (2 folhas 3×2 com alfa, 1536×1024 rgba; pedidos no método Prompt-Lens), recortados pelo alfa (~480 px), AVIF (2 trilhas) e WebP `yuva420p` de 160 e 320 em `public/painel/clientes/marcas/`. `MarcaDoCliente` (iniciais em HTML; selo pelo slug) nos cartões da Carteira e do CRM, no herói do Cliente e na gaveta do negócio.
  - **4 vazios** gerados no Grok Imagine (Qualidade 2.0, 4 variações cada, 1408×1408), escolhidas v2/v1/v2/v2, recorte central e preto puro, AVIF/WebP 240 e 480 em `public/painel/clientes/vazios/`. `VazioDaSecao` (com `mix-blend-mode: screen`) na Carteira (sem clientes e filtro sem resultado), CRM (esteira vazia e coluna vazia), Cliente (Andamento com o `empty-tasks` do A6; Contexto, Escopo e Pesquisa) e Atividades.
  - **8 ícones** em SVG (contrato 11 §4: ícone de interface não se gera; folha de referência do Grok) em `public/painel/clientes/icones/`. `IconeDaEtapa`/`IconeDaTemperatura` em `Selos.tsx`, topo das colunas do CRM (bloco com a cor da etapa), filtro de temperatura, diálogo de lead e gaveta. Azul solto do frio trocado por tokens.
  - Correções vistas no caminho: cartão do negócio não encolhe mais na coluna cheia (`flex-shrink: 0`); teste B9-3 com a rota `clientes`.
  - Descritores em `assets-src/clientes/` (7) e registro na coleção `componentes` (`painel-clientes-<peça>`); progresso pelo CLI `a2a` (`tool: gpt`).
  - Capturas antes e depois (com a C2c junto) em `docs/diario/execucoes/capturas/c2d/`, 1440×900 e 375×812, incluindo os estados vazios.
  - Testes novos: `apps/painel/tests/unit/clientes-pecas.test.tsx`.
- **Trabalho conjunto com o Antigravity:** prompt pronto em `docs/diario/execucoes/C2e-prompt-antigravity-junto-com-geradores.md` (ícones das peças nos gráficos dele, herói com selo e textura, loop Veo do vazio da esteira).
- **Próximo ato:** o chat "Painel | Clientes e CRM" faz `git merge origin/feat/clientes-front-geradores` (traz a C2c junto) e publica.
- **Memória:** `docs/memorias/2026-10-28--claude-code--clientes-pecas-gpt-grok.md`.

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
