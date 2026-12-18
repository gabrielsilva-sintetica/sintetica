# MD de execução — `35-ux-acoes-formularios`

```
Projeto:     aprendizado_frontend (base de conhecimento genérica de front-end)
Branch:      35-ux-acoes-formularios (pasta NÃO é Git: "branch" = frente de trabalho)
Assignee:    Claude Code (sessão da frente design-system, filha de local_95af2cbc-7535-439e-a6c8-dfce7ea83cee)
Packet:      pedido do humano, 2026-10-23: pesquisar 10 sites + 10 repositórios e 20+ vídeos de UX, salvar o aprendizado
             aqui e aplicar na K2CON
Ref_commit:  n/a (sem Git)
Aberta em:   2026-10-23
Estado da branch: concluída (2026-10-23); sem Git, nada a mesclar
```

## Aceite
- [x] Pesquisa dividida em duas sessões paralelas: doc 17 (sites e repositórios; MD `17-sites-repos--MD_EXECUCAO.md`) e doc 18
      (vídeos; MD `18-videos-ux--MD_EXECUCAO.md`) — cada uma escreveu só o próprio doc.
- [x] Tópico novo `03_conhecimento/topicos/35-ux-acoes-formularios-celular-desktop.md`: receita genérica (ações, filtros, formulário sem JS,
      página longa no celular, camada de JS), armadilhas medidas na aplicação e o caso da K2CON.
- [x] `README.md`, `03_conhecimento/topicos/30-mapa-de-evidencias-e-indice.md` e `docs/diario/execucoes/README.md` atualizados **no final**,
      por um agente só (esta sessão), só com acréscimos: docs 17/18 na tabela, tópico 35 no índice e no mapa problema →
      guia, erratas do doc 17 §4, linhas de confiança, 13 clones novos em `05_terceiros/repos_ref/`.
- [x] Guia genérico; K2CON só como estudo de caso.

## Tópicos
### T1 — Pesquisa (duas sessões)
Estado: feito
Log:
- 2026-10-23 — Doc 17: 20 itens, 13 clones rasos, nada instalado nem compilado. Doc 18: 30 vídeos, 30/30 transcrições lidas
  num venv do scratchpad e apagadas; só resumos e no máximo uma citação curta por vídeo na base.

### T2 — Aplicação (fora desta pasta) e tópico 35
Estado: feito
Log:
- 2026-10-23 — Aplicado na K2CON em `feat/ux-parceiros` (worktree `C:\dev\K2CON\.claude\worktrees\feat-ux-parceiros`); o que
  entrou e o backlog estão em `K2CON/docs/diario/execucoes/feat-ux-parceiros--MELHORIAS.md`. As armadilhas medidas ali
  (botão desabilitado perde `name=value`, autocomplete de terceiro, CNPJ alfanumérico × back-end que só guarda dígitos,
  `<select>` que apaga valor legado, CLI do shadcn na worktree) viraram a seção "Armadilhas" do tópico 35.

### T3 — Integração no índice
Estado: feito
Log:
- 2026-10-23 — README (contagem de guias 35, "Comece aqui", tabela de docs, `05_terceiros/repos_ref/`), tópico 30 (índice, erratas,
  docs de estudo, mapa problema → guia, tabela de confiança) e README das execuções.

### T4 — Ferramentas, MCPs e skills na base (pergunta do humano: "salvou todas as descobertas, MCPs, CLIs, repositórios… também?")
Estado: feito
Log:
- 2026-10-23 — Faltava na base o que ficou só na K2CON e no scratchpad. Acrescentados: doc 19 (MCPs testados, skills,
  armadilhas de CLI, técnicas de QA medidas), `04_recursos/ferramentas/` (4 scripts + README), clones `05_terceiros/repos_ref/web-interface-guidelines`
  e `05_terceiros/repos_ref/agent-skills` (sparse), linha datada no tópico 34 §9, linhas no README e no tópico 30. Lições de QA também
  no tópico 35 (Armadilhas).

### T5 — 2ª rodada (pedido do humano: "expanda de novo a pesquisa… melhora o K2CON; e salva tudo no repositório de aprendizado")
Estado: feito (4ª rodada pedida pelo humano: ver T6)
Log:
- 2026-10-23 — As duas sessões de pesquisa da 1ª rodada receberam a 2ª: doc 20 (10 repositórios + 10 sites de back-office)
  pronto e integrado no README, no tópico 30 e no README das execuções; doc 21 (20 vídeos de 2025–2026) pendente.
- 2026-10-23 — Pedido do humano: logs de pesquisa só nesta base; na K2CON só o resultado aplicável. Comentários e MDs da
  K2CON passaram a explicar cada regra sem citar estudos.
- 2026-10-23 — Aplicação na K2CON (`feat/ux-parceiros-2`, commitada pelo Controle como `0bc1896`): ver o estudo de caso
  da 2ª rodada no tópico 35. Nesta base: tópico 35 (Passos 3b e 4b, armadilhas do `cn()`), doc 19 §4 (ordem de classes,
  `compareDocumentPosition`), `04_recursos/ferramentas/auditoria-tabelas-largas.py` e `04_recursos/ferramentas/exemplo-k2con-verificar-listas-e-formularios.mjs`.
- 2026-10-23 — Higiene (R12) da worktree da K2CON depois do commit do Controle: 2,43 GB → 0,015 GB; Postgres de teste removido.
- 2026-10-23 — Doc 21 pronto (20 vídeos; legendas bloqueadas pelo YouTube, texto-base oficial marcado) e integrado no
  README, tópico 30 (erratas do §2, mapa, confiança) e README das execuções. Aplicado na K2CON em `feat/ux-parceiros-3`
  (`:user-invalid`, reduced motion que reduz, `<details>` animado, `/novidades`, skill `modern-web-guidance` local); nesta
  base: tópico 35 §Passo 3c e armadilhas (porta de outra sessão, `beforeunload` no teste), doc 19 (skill do Chrome, porta
  própria por frente) e `04_recursos/ferramentas/exemplo-k2con-verificar-validacao-e-movimento.mjs`.
- 2026-10-23 — 3ª rodada pedida pelo humano ("mais 10 repositórios e 10 links… depois avisar pro chat principal"): doc 22 com
  a sessão de sites/repos, com três listas para o chat principal (MCPs/CLIs, componentes, regras).
- 2026-10-23 — Doc 22 pronto (10 repositórios, 10 links, 4 MCPs por aperto de mão) e integrado no README, tópico 30
  (erratas do §4, mapa, confiança), README das execuções e doc 19 (régua nova: ler as flags de coleta de dados de todo MCP).
  As listas (a)/(b)/(c) do §6 foram repassadas ao chat principal da K2CON.
- 2026-10-23 — K2CON: o Controle mesclou o redesenho "Cume" e pediu para reaplicar a `feat/ux-parceiros-3` sobre ele. Lições
  na base (tópico 35 §Armadilhas): stash → avanço rápido → stash pop sem commit na branch; revisar o que mesclou sozinho;
  rodar o axe na vitrine de novo (pegou o laranja a 2,77:1 sobre a tela nova); medir cor depois da transição.
  Novo exemplo: `04_recursos/ferramentas/exemplo-k2con-verificar-menu-details.mjs`.

## Sessões
### Sessão 2026-10-23
Tipo: E
Feito: T1–T4.
Não feito: nada do aceite.
Bloqueios para o humano: nenhum.
Teste rodado? não se aplica (documentação); a aplicação foi testada na K2CON (ver o MD de lá).
Próximo ato (um): nenhum nesta base.
