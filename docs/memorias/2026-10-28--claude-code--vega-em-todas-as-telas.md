# Vega e linguagem do site em todas as telas do painel — memória do agente

- **Data:** 2026-10-28 · **Agente:** claude-code (chat "Painel | Vega em todas as telas") · **Projeto/branch:** painel A2A, `feat/painel-vega-em-tudo`

## 1. Estado em uma tela
- Base `packages/ui` na linguagem do site: `PageHeader` com `eyebrow` `[NN / Tela]` e `SplitText`, `StatTile` com `Counter`,
  `Tabs`, `DataTable`, `FilterBar`, `EmptyState`, `ErrorState`, `Dialog`, `Sheet`, `Toast`, `Tooltip`, `LiveFeed`,
  `ConfirmCard`, `KanbanColumn`, `SectionTabs` sem estilo em linha (classes no bloco "ACABAMENTO VEGA" do `globals.css`).
  Fica de fora o `CommandPalette` (é do chat de Clientes/CRM).
- Navegação por seções (`170ec38` do CRM) juntada à casca visual: `s-nav-item`, `s-topbar`, `MarcaViva`, barra do celular
  Comando · Chat · **Vega no meio** · Tarefas · Mais.
- Telas refeitas (layout, não só cabeçalho): Custos (barra de vida do Vega em destaque), Colab (medidor de CUs e jobs em
  cartões), Continuidade (próximo ato com o `Emblem`, trilha de documentos, leitor em abas), Projetos (saúde em anel),
  Tarefas e Execuções (`FilterBar`, abas), Conexões (mapa vivo, `Tooltip` e `Toast` no "Verificar agora"), Agentes (órbita
  do A2A), carregando/erro/404 com `DotField`, `SynthesisCanvas` e `LatticeCanvas`.
- Numeração dos rótulos combinada entre os chats: 01 Comando · 02 Vega · 03 Conversa · 04 Carteira · 05 CRM · 06 Projetos ·
  07 Tarefas · 08 Execuções · 09 Continuidade · 10 Agentes · 11 Colab · 12 Conexões · 13 Custos.

## 2. Decisões e o porquê
- A casca é uma moldura de `100dvh` e só o `main` rola — o `scrollIntoView` do chat rolava a janela e o topo sumia.
- Fundo do ambiente no próprio `main`, sem `::before` nem `isolation` — o `isolation` prendia diálogos e gavetas embaixo do
  topo e da barra lateral.
- Cascata de entrada (`.s-conteudo > * > *`) só com opacidade e fora da `/vega` (`.vp`) e do chat — `transform` ou opacidade em
  animação vira caixa de referência/contexto de empilhamento e a gaveta fixa do mapa do Vega abria fora do lugar.
- `FilterBar` desenha os campos uma vez só (antes duplicava: gaveta do celular + barra do desktop).
- Sem regra de segurança nova; sem subagentes (o Gabriel não autorizou).

## 3. O que aprendi (armadilhas, comandos, caminhos)
- Captura com o painel do navegador escondido congela animações: a tela parece "esmaecida". Trazer a aba para a frente
  (`tabs_select`) ou ler o estado por JavaScript.
- O servidor de desenvolvimento deixado por outra sessão na porta 3130 parou de ver mudanças de CSS módulo; conferir com
  build: `npm run build -w painel-web` e `next start` na 3150 (`.claude/launch.json` local, fora do Git).
- O heredoc do Bash quebra com alguns blocos JSX/CSS grandes: escrever o script Python num arquivo do scratchpad e rodar.
- Push e fetch com a conta da Sintetica sem trocar a ativa:
  `GH_TOKEN="$(gh auth token -u gabrielsilva-sintetica)" git -c credential.helper= -c "credential.helper=!gh auth git-credential" push`.
- e2e da pilha real sem compilar a API: `PAINEL_API_BIN=C:/dev/Sintetica-wt/painel-deploy/target/debug/painel-api.exe`
  (mesma fonte de `services/` e migrations).
- Sessão de teste no painel local: cookie `sintetica_session` = base64url de `{userId,email,role:'operator',createdAt,expiresAt}`.

## 4. Como continuar (próximos passos exatos)
1. MD de execução: `docs/diario/execucoes/VEGA-EM-TUDO--MD_EXECUCAO.md` (§10 diário, §11 testes).
2. Publicar sempre da `main` com `bash infra/deploy-web.sh` depois de juntar a `origin/main`.

## 5. Pendências e riscos
- Vídeo de celular do login (`login-lattice-loop-mobile`) sem uso — é do chat da main (avisado).
- `CommandPalette` ainda com estilo em linha — é do chat de Clientes/CRM.
- O `chat.module.css` ainda declara `height: calc(100vh - 64px)` e margem negativa no `.raiz`; o `ambiente.css` anula.
  Pode sair quando o chat da main mexer de novo.

## 6. Ligações
`[[2026-10-28--claude-code--remodelagem-do-chat]]`, `docs/diario/execucoes/remodelagem-visual-painel--MD_EXECUCAO.md`,
MD C2 de Clientes/CRM.
