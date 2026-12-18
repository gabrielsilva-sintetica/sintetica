# C2b — Acabamento do front da seção Clientes (MD de Execução)

> **Branch:** `feat/painel-clientes-crm` (mesma da C2; worktree `C:\dev\Sintetica-wt\clientes-crm`)
> **Data:** 2026-10-28 · **Pedido do Gabriel (texto dele, organizado):** "quero nível novo de qualidade do novo front-end que estamos finalmente consertando". **Ao terminar a tarefa toda (C2: banco, API, Vega, telas, dados), ANTES de publicar, remodelar tudo no front-end e criar o que precisar de componentes com o método do repositório de front-end, que usa vários modelos de geração, para deixar no nível mais alto possível.**
> **Quando roda:** depois de T5 (dados) do MD `C2-painel-clientes-crm--MD_EXECUCAO.md` e **antes** de T6 (publicação). Não é polimento "para depois": é a etapa obrigatória entre terminar e publicar.

## RETOMADA
- **Estado:** não começou (a C2 ainda está nas telas e nos dados).
- **Próximo ato:** quando a C2 chegar ao T6, fazer este MD inteiro primeiro; só então publicar.

## 1. A régua de qualidade (o que "nível novo" quer dizer)
A referência é a remodelagem que está sendo feita em `feat/painel-vega-em-tudo` (worktree `C:\dev\Sintetica-wt\painel-vega-em-tudo`, MD `docs/diario/execucoes/VEGA-EM-TUDO--MD_EXECUCAO.md`) e na `main` (commits `980270e` Vega no site e `84cbe64` fontes do site). A seção Clientes tem de ficar **no mesmo nível ou acima**, nunca num estilo paralelo:
- **Casca:** topo de vidro (`s-topbar`), item ativo com barra de luz e brilho (`s-nav-item`), entrada das telas em cascata (`s-conteudo`), fundo de ambiente fixo (`ambiente.css`: `glow-linear-top`, `grid.svg`, brilhos), `MarcaViva` (monograma no estado do Vega).
- **Cabeçalho de toda tela:** `PageHeader` com `eyebrow` no formato `[NN / Tela]` e título com `SplitText`. Numeração alinhada às seções (combinar com a sessão visual; proposta: 01 Comando, 02 Vega, 03 Conversa, **04 Carteira, 05 CRM**, 06 Projetos, 07 Tarefas, 08 Execuções, 09 Continuidade, 10 Agentes, 11 Colab, 12 Conexões, 13 Custos). A tela do Cliente usa o rótulo da Carteira com o nome (`04 / Carteira · IOCUS`).
- **Números:** `StatTile` com `Counter` (lê pt-BR, anima só na primeira vez) e sparkline preenchido onde houver série (ex.: tarefas concluídas por dia do cliente).
- **Cartões:** vidro, filete de luz no topo e brilho no hover (o `globals.css` "ACABAMENTO VEGA" define); a Carteira e o CRM usam os mesmos, não sombra própria.
- **Vega presente:** `IconeDoAgente` e `IconeDoEstado` em tarefas e execuções do cliente; atividades gravadas pelo Vega com `VegaMarca` pequeno; botão "Atualizar com o Vega" com o Vega no estado "pensando" (`useVega`) enquanto a conversa roda; `LiveBadge` quando chega evento `client` ao vivo.
- **Estados desenhados:** vazio com `VazioDesenhado` (ilustrações do A6: `empty-*`) ou `VegaGrade` (coluna vazia da esteira); carregando com esqueleto lilás; erro com `ErrorState` (ou `VegaGarraCaida` na tela inteira).
- **Movimento:** `motion` / CSS com `--easing-fluid`; arrastar na esteira com cartão "levantado" e coluna-alvo iluminada; `prefers-reduced-motion` reduz, não zera.
- **Tipografia e cor:** só tokens do contrato 09 (Archivo, JetBrains Mono para dados, roxo `#a855f7`, superfícies pretas). Nada de cor solta fora dos tokens (exceção registrada: o azul do "frio" `#9fb4d9`, a trocar por token ou por ativo gerado).
- **Celular:** a esteira rola com encaixe por coluna; formulários em uma coluna; alvos de toque de 44 px.

## 2. O método (repositório de front-end + vários modelos de geração)
Fontes: contrato 11 (`painel/contratos/11_geracao_de_midia_e_frontend.md`), `docs/integracoes/geracao-de-midia.md`, `agentes/geracao/README.md`, `docs/integracoes/frontend.md` e o repositório `C:\dev\aprendizado_frontend` (porta de entrada: `README.md`, `RITUAIS.md`, `AGENTS.md`, `toolkits/README.md`, `design/`).
1. **Ler os conceitos de design que a seção usa** (`aprendizado_frontend/design/conceitos/`): 21 densidade, 23 dados densos (tabela e painel), 25 arquitetura de informação e navegação, 26 fluxo e tarefa (esteira), 28 formulários, 29 estados e retorno, 32 busca e filtros, 44 identidade e assinatura visual, 14 hierarquia. Aplicar as **medidas** de cada um (ex.: números alinhados à direita e tabulares, uma altura de linha por lista, filtro com estado visível, item atual com `aria-current`).
2. **Gerar o que faltar com o gerador certo (contrato 11 §1):** Gemini para 4K e animação complexa; GPT para peça artística (fundo transparente); Grok para volume simples. Peças previstas para a seção:
   - ilustrações de vazio: `empty-clients` (Carteira sem clientes) e `empty-pipeline` (esteira vazia), no mesmo traço das `empty-*` do A6;
   - textura de fundo do herói do Cliente (luz roxa e grade, sem texto);
   - ícones das 5 etapas da esteira e das 3 temperaturas (frio, morno, quente) no estilo dos 18 ícones do A6 (`public/painel/icons/`), para trocar os ícones genéricos;
   - (opcional) pequeno loop do Vega "lendo o Drive" para o estado "atualizando".
   Cada peça: resolução máxima do gerador, tamanho real registrado (nunca ampliar), finais em AVIF/WebP/SVG ≤ 5 MB no repositório, original no Drive (pasta do painel), descritor `.json` e registro na coleção `componentes` (chave `painel-<peça>`), como manda o contrato 11 §2–§3. Ativo gerado nunca leva texto.
3. **Criar componentes só se forem usados na mesma hora** (regra do Gabriel: nada criado e não aplicado). Varredura final com `grep` de cada arquivo novo.
4. **Remodelar tudo da seção**, mexendo de verdade em posição e elementos, não só em cor: Carteira (herói com números e o Vega, grade de cartões), Cliente (herói com textura gerada, abas, linha do tempo), CRM (resumo da esteira, quadro, gaveta do negócio, diálogo de lead), painel de rotinas do Vega.

## 3. Passo a passo (nesta ordem)
1. `git fetch origin && git merge origin/main` e, se `feat/painel-vega-em-tudo` já tiver push, `git merge origin/feat/painel-vega-em-tudo` (ou esperar o merge dela na main). Resolver conflito no `AppShell.tsx` mantendo a estrutura de seções desta branch e o visual da outra.
2. Trocar o cabeçalho das 3 telas por `PageHeader` com `eyebrow`; `StatTile` + `Counter` nos números; cartões nas classes do acabamento; tirar do `clientes.module.css` o que o `globals.css` já faz (sombra, filete, hover) para não ter dois estilos.
3. Gerar as peças da seção 2 (item 2), registrar, aplicar.
4. Aplicar o Vega nas telas (item 1, "Vega presente").
5. Conferir no navegador, desktop 1440×900 e celular 375×812, **com captura de cada tela antes e depois**, e mandar as capturas ao Gabriel (SendUserFile).
6. Testes: `npm run typecheck`; `npm test -w painel-web`; `npm run build -w painel-web`; testes de unidade novos da seção.
7. Só então seguir para T6 da C2 (publicar Fly e Vercel e testar no ar).

## 4. O que não fazer
- Não dizer que remodelou se não mudou posição e elementos; não dizer que publicou sem ter publicado e aberto no ar.
- Não criar regra de segurança, confirmação ou trava (nada de "tem certeza?" ao arrastar ou apagar).
- Não editar os arquivos que a sessão visual está remodelando sem combinar (ver "Sessões paralelas" no MD da C2).
