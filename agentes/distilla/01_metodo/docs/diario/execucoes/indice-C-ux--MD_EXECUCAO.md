# MD de execução — `indice/ux` (frente C do índice)

```
Projeto:     aprendizado-frontend (super-repositório de design; ver MANIFESTO.md)
Branch:      indice/ux (worktree /workspace/af-ux, a partir da main aff9ad7)
Assignee:    Claude Code (chat próprio da frente C)
Packet:      pedido do Gabriel, 2026-10-28: conceitos 24–33 (família ux) no formato da frente A, evidência de mercado
             com ≥ 2 grandes marcas de fontes diferentes por conceito (lidas ou medidas, datadas), índices nas pastas
             tocadas. Sem commit, merge nem push.
Ref_commit:  aff9ad7
Aberta em:   2026-10-28
Estado da branch: execução concluída (2026-10-28); sem commit, à espera do merge final
```

## Contexto e prioridade
1. Prioridade 1: conceitos 24–33 em `03_conhecimento/design/conceitos/`, no formato de `03_conhecimento/design/modelo-de-conceito.md` (frente A).
2. Prioridade 2: "Evidência de mercado" com ≥ 2 grandes marcas / design systems de fontes diferentes, lidas
   (WebFetch) ou medidas, com data.
3. Prioridade 3: índices nas pastas criadas ou tocadas; lista "Para somar no merge final".
Feature primeiro; perfeccionismo depois.

## Ler (e só isto)
1. `/workspace/prompts/aprendizado-frontend-primeira-sessao.md`, `/workspace/prompts/REGRAS_DE_EXECUCAO.md`,
   `/workspace/prompts/sessao1-saida.md` (proposta aprovada).
2. `/workspace/aprendizado-frontend/design/modelo-de-conceito.md` e `03_conhecimento/design/conceitos/11-gestalt.md` (frente A, SÓ
   LEITURA); `/workspace/af-copy/design/conceitos/59-atrito.md` (frente D, SÓ LEITURA).
3. `/workspace/prompts/auditoria-2.md` (erros concretos) e `/workspace/prompts/referencias-auditoria-1.md`.
4. Evidência do repo (proposta §3, linha ux): docs 18, 21, 24, 26, 28, 31; 25 §1.10; tópicos 06, 23, 24, 31, 35,
   36 passos 11–15.

## Touch
- `03_conhecimento/design/conceitos/24-*.md` … `03_conhecimento/design/conceitos/33-*.md` (10 arquivos novos)
- este MD

## Do not touch
- Arquivos gerais da raiz (README, MANIFESTO, AGENTS, RITUAIS…), docs 01–35, `03_conhecimento/topicos/*`, `03_conhecimento/design/README.md`,
  `03_conhecimento/design/conceitos/README.md`, `03_conhecimento/design/mapa.md`, `03_conhecimento/design/grafo.json`, `03_conhecimento/design/indice-reverso.md`,
  `03_conhecimento/design/glossario.md`, `03_conhecimento/design/fontes.md`, `03_conhecimento/design/trilha-de-treino.md`, `03_conhecimento/design/familias/*`,
  `docs/diario/execucoes/README.md`, conceitos de outras frentes.
- Qualquer coisa em `/workspace/aprendizado-frontend` (frente A) e `/workspace/af-copy` (frente D).
- Gerador: só com `--seco`, numa cópia temporária.

## Aceite
- [x] 10 conceitos (24–33) com YAML completo e as 13 seções (12 escritas + "Ligações", gerada no merge).
- [x] Toda fonte do YAML e toda marca do corpo com data; regra de vídeo respeitada ([SEM VISUAL] ou frame visto).
- [x] Regra com limiar só com fonte lida na própria linha; senão [NÃO CONFIRMADO]/[INFERÊNCIA] e não conta para `pronto`.
- [x] Cada conceito: ≥ 2 grandes marcas/design systems de fontes diferentes na Evidência de mercado, lidas ou medidas.
- [x] Clones: só `05_terceiros/repos_ref/<nome>` se existir nesta máquina; senão link do GitHub + "não clonado nesta máquina".
- [x] "Para somar no merge final" preenchida.
- [x] Testes só no fim, numa cópia mesclada (A + C): gerador `--conferir --seco` e `conferir-indices --conferir`.

## Tópicos
### T0 — Abertura
Estado: feito
Log:
- 2026-10-28 — Leitura feita (prompts 1–5, MANIFESTO, RITUAIS, AGENTS). MD criado. `05_terceiros/repos_ref/` desta máquina só tem
  `MANIFESTO.md` e `README.md` (nenhum clone): todo repositório citado vai como link do GitHub com "não clonado nesta
  máquina".

### T1 — Evidência do repositório
Estado: feito
Log:
- 2026-10-28 — Lidos: doc 18 §1 (V01–V30), doc 21 §1.2–§1.5 e §2 (W06–W20, Baseline), doc 24 §1 (Y01–Y21), doc 28 §1
  (S01–S20), doc 31 R06–R10, R16–R18, R30; doc 25 §1.10; tópico 35 inteiro (passos 1–5); tópico 36 passos 11–16;
  receitas dos tópicos 06, 23 e 24. Tópico 31 não usado (específico de colecionáveis; nada geral que os outros não
  cubram).
- Regra de vídeo: as fichas dos docs de vídeo são **texto** (transcrição lida ou texto-base); nenhuma regra com limiar
  destes conceitos se apoia só em vídeo — o limiar vem de fonte escrita lida hoje (NN/g, GOV.UK, Carbon, Atlassian,
  Apple HIG, Baymard, WCAG, Android). Exemplo visual de vídeo citado vai com `[SEM VISUAL 2026-10-28: não confirmado]`.
  Nenhum quadro de vídeo foi extraído (não foi preciso).
- Decisão: `conceitos:`/`tensoes:` só com ids que existem em A + C (01–18, 46, 24–33). Vizinhos da frente D
  (atrito, microcopy-de-acao, mensagens-de-erro-e-sistema, chamada-para-acao) e de B/E ficam no texto e no "Para
  somar no merge final".

### T2 — Evidência de mercado (WebFetch, 2026-10-28)
Estado: feito
Log:
- Lidos (todos 2026-10-28): GOV.UK (question pages, service navigation, check answers, complete multiple tasks, text
  input, error summary, notification banner); IBM Carbon (button, progress indicator, UI shell left panel, loading
  pattern); Atlassian (button, onboarding spotlight); Apple HIG em JSON (tab bars, accessibility, onboarding);
  Cloudscape/AWS (empty states, onboarding, filter patterns); GitHub Primer (degraded experiences); Google (Android
  accessibility help: touch target 48dp); Baymard (applied filters, no results, adaptive errors, inline validation);
  NN/g (minimize cognitive load, menu design, breadcrumbs, clickable elements, web form design, response times,
  progress indicators, confirmation dialogs, onboarding tutorials, error-message guidelines); web.dev (sign-up form);
  W3C (WCAG 2.5.8); UXmatters (Hoober 2013); MDN (`pointer`).
- Falharam: NN/g Hick's law (404); Material 3 navigation bar (página só com JS, sem corpo); Smashing "target sizes"
  (404); Polaris empty state (redireciona para shopify.dev/docs/api/polaris, não seguido). Nenhum número deles usado.
- Medição: nenhuma (só leitura). Não foi preciso VM; sem desvio a registrar.

### T3 — Conceitos 24–33
Estado: feito
Log:
- 2026-10-28 — 10 conceitos escritos, todos `estado: pronto` (fonte marcada e datada, regra com limiar e fonte na
  linha, medida com ferramenta, artefato do repo, treino). Ids: carga-cognitiva-e-decisao (decisao),
  arquitetura-de-informacao-e-navegacao (estrutura), fluxo-e-tarefa (fluxo), acoes-e-affordance (acao), formularios
  (entrada), estados-e-retorno (retorno), erro-e-recuperacao (retorno), primeiro-uso (fluxo), busca-e-filtros
  (estrutura), toque-e-modos-de-entrada (entrada).
- Cada um tem ≥ 2 marcas/design systems de fontes diferentes, lidos hoje (GOV.UK, Carbon, Atlassian, Apple HIG,
  Cloudscape, Primer, Android, W3C, Baymard, NN/g, web.dev).
- Limiares sem fonte lida estão marcados [INFERÊNCIA] (SEQ ≥ 5,5; tree test ≥ 80%; desfazer ≥ 5 s; rubrica ≥ 10/12;
  lista de primeiros passos ≤ 5; teste de 5 s 4/5); número de vídeo não confirmado ficou [NÃO CONFIRMADO] (Spotify;
  +12% de permissões; Material 3 4×).
- Clones citados no corpo como link do GitHub + "não clonados nesta máquina"; no YAML, `repos:` usa nomes do
  `05_terceiros/repos_ref/MANIFESTO.md` (o gerador confere pelo manifesto).
- Ferramentas `auditoria-botoes-campos.py` e `auditoria-tabelas-largas.py` descritas como grep escrito para um projeto
  (adaptar as regex) — é o que o cabeçalho delas diz.

### T4 — Índices
Estado: feito (sem pasta nova)
Log:
- 2026-10-28 — Não criei pasta. As duas pastas tocadas (`03_conhecimento/design/conceitos/`, `docs/diario/execucoes/`) têm índice
  geral/gerado que esta frente não pode editar; o que falta neles está em "Para somar no merge final".

### T5 — Testes (só no fim, em cópia)
Estado: feito
Log:
- 2026-10-28 — Cópia `/tmp/audC` = worktree da frente A (com os arquivos não rastreados, sem `.git`) + os 10 conceitos e
  este MD. Apagada depois.
  - `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --seco`: **29 conceitos, 663 ligações, 0 pendências, 12
    lacunas, 21 arquivos mudariam** (esperado antes do merge). Tópicos 34/36, docs 17/35, clones 70/142.
  - Lacunas desta frente (8): vizinho sem volta 24→hierarquia, 24→gestalt, 25→hierarquia, 27→hierarquia,
    27→enfase-e-ponto-focal, 28→gestalt, 29→animacao-e-transicao, 33→gestalt. As outras 4 são de cobertura (docs,
    ferramentas, toolkit e clones sem conceito), da frente F.
  - `node 04_recursos/ferramentas/conferir-indices.mjs --conferir`: **48 pastas, 2 falhas**, ambas de arquivo geral/gerado:
    `03_conhecimento/design/conceitos/README.md` não cita 24–33; `docs/diario/execucoes/README.md` não cita este MD.
- Para repetir: `cp` dos 10 conceitos + MD para uma cópia da `main` já mesclada com A e rodar os dois comandos acima.

## Para somar no merge final
1. **Gerador** (na main, depois de mesclar A): `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` →
   regrava `03_conhecimento/design/mapa.md`, `grafo.json`, `indice-reverso.md`, `03_conhecimento/design/README.md` (tabela), `03_conhecimento/design/conceitos/README.md`
   (24–33), `03_conhecimento/design/familias/ux.md` (hoje "Nenhum conceito ainda") e os rodapés de tópicos/docs.
2. **`docs/diario/execucoes/README.md`**: linha para `indice-C-ux--MD_EXECUCAO.md`.
3. **Volta cruzada com A** (acrescentar no YAML `conceitos:` dos conceitos de A): `hierarquia` ← carga-cognitiva-e-decisao,
   arquitetura-de-informacao-e-navegacao, acoes-e-affordance; `gestalt` ← carga-cognitiva-e-decisao, formularios,
   toque-e-modos-de-entrada; `enfase-e-ponto-focal` ← acoes-e-affordance; `animacao-e-transicao` ← estados-e-retorno.
4. **Volta cruzada com D** (quando A + C + D estiverem juntos), nos dois sentidos:
   formularios ↔ atrito (59), formularios ↔ microcopy-de-acao (51); erro-e-recuperacao ↔ mensagens-de-erro-e-sistema
   (52); acoes-e-affordance ↔ microcopy-de-acao (51) e chamada-para-acao (56); primeiro-uso ↔ atrito (59);
   fluxo-e-tarefa ↔ atrito (59). D já cita "conceito de formulários, a ligar no merge" e "erro e recuperação": trocar
   o texto por link para `28-formularios.md` e `30-erro-e-recuperacao.md`.
5. **Volta cruzada com B** (layout/qualidade, quando existirem os ids): carga-cognitiva-e-decisao e
   toque-e-modos-de-entrada ↔ conceito de densidade (21); estados-e-retorno ↔ resposta à interação (INP, 35) e
   estabilidade visual (CLS, 36); toque-e-modos-de-entrada ↔ teclado e foco (40); arquitetura ↔ grade responsiva (22).
   Nos conceitos 24, 29 e 33, os textos "família layout, frente B" e "família qualidade (frente B)" viram links.
6. **Volta cruzada com E** (processo): fluxo-e-tarefa e carga-cognitiva-e-decisao ↔ pesquisa e teste com usuários (63)
   (SEQ, tree test, teste de 5 s).
7. **`03_conhecimento/design/glossario.md`** (família ux): carga cognitiva, lei de Tesler, revelação empurrada × puxada, zero
   resultados, skeleton, desfazer × confirmar, alvo de toque (2.5.8), `pointer: coarse`, resumo de erros, lista de
   tarefas, indicador de etapas.
8. **`03_conhecimento/design/fontes.md`** (bloco ux, todas lidas em 2026-10-28): GOV.UK (question pages, service navigation, check
   answers, complete multiple tasks, text input, error summary, notification banner); Carbon (button, progress
   indicator, UI shell left panel, loading pattern); Atlassian (button, onboarding spotlight); Apple HIG JSON (tab bars,
   accessibility, onboarding); Cloudscape (empty states, onboarding, filter patterns); Primer (degraded experiences);
   Android Accessibility Help (touch target); Baymard (applied filters, no results, adaptive errors, inline
   validation); NN/g (minimize cognitive load, menu design, breadcrumbs, clickable elements, web form design, response
   times, progress indicators, confirmation dialog, onboarding tutorials, error-message guidelines); web.dev
   (sign-up form); WCAG 2.5.8; Hoober/UXmatters 2013; MDN `pointer`. Falharam: NN/g Hick's law (404), Material 3
   navigation bar (só JS), Smashing target sizes (404), Polaris empty state (redireciona).
9. **`03_conhecimento/design/trilha-de-treino.md`**: bloco ux com 1 treino por conceito (o primeiro da seção Treino de cada um).
10. **Nota de precisão** (tópico 30, não é contradição): doc 18 V26 traz "abaixo de ~2 s nenhum indicador de página
    inteira" como [INFERÊNCIA]; a NN/g escrita (Sherwin 2014; Nielsen 1993) pede algum indicador acima de ~1 s e laço
    para ~2–10 s. O conceito 29 usa 1 s para "algum retorno" e reserva o skeleton de página para 1–10 s.
11. **Lacuna de evidência:** nenhuma medição própria nesta frente (só leitura). Rodada futura na VM: medir alvos de
    toque a 375 px e visão de filtros aplicados em 5 lojas/painéis grandes (`capturar-telas.mjs` + DevTools), sessão
    `indice-ux`.

## Sessões
### 2026-10-28
- **Feito:** T0–T5; 10 conceitos `pronto`; MD com "Para somar no merge final".
- **Não feito (motivo):** índices de `03_conhecimento/design/conceitos/` e `docs/diario/execucoes/` (arquivos gerais/gerados; vão no
  merge); medição na VM (não houve medição pesada; nada a terceirizar).
- **Teste rodado:** gerador `--conferir --seco` (0 pendências, 12 lacunas) e `conferir-indices --conferir` (2 falhas
  esperadas de merge), numa cópia A + C.
- **Próximo ato:** o orquestrador mescla A, depois esta branch, e aplica os itens 1–4 de "Para somar".
