# MD de execução — `indice/copy-conversao` (frente D do índice)

```
Projeto:     aprendizado-frontend (super-repositório de design; ver MANIFESTO.md)
Branch:      indice/copy-conversao (worktree /workspace/af-copy, a partir da main aff9ad7)
Assignee:    Claude Code (chat próprio da frente D)
Packet:      pedido do Gabriel, 2026-10-27: conceitos 49–61, pasta 03_conhecimento/copy/ com docs detalhados das 4 fontes novas,
             índices multi-hierárquicos em todas as pastas, fontes com data. Sem commit, merge nem push.
Ref_commit:  aff9ad7
Aberta em:   2026-10-27
Estado da branch: execução concluída (2026-10-27) + correções da auditoria 1 (2026-10-28); sem commit, à espera do merge final
```

## Contexto e prioridade
1. Prioridade 1: conceitos 49–54 (copy) e 55–61 (conversão) no formato de `03_conhecimento/design/modelo-de-conceito.md` (frente A).
2. Prioridade 2: `03_conhecimento/copy/` com docs por assunto tirados das 4 fontes novas, cada doc ligado aos conceitos 49–61.
3. Prioridade 3: índices em todas as pastas de `03_conhecimento/copy/` (geral → assunto → grupo) e registro de fontes com data.
Feature (conteúdo útil e ligado) primeiro; perfeccionismo depois.

## Ler (e só isto)
1. `/workspace/prompts/aprendizado-frontend-primeira-sessao.md`, `/workspace/prompts/REGRAS_DE_EXECUCAO.md`,
   `/workspace/prompts/sessao1-saida.md` (proposta aprovada).
2. `/workspace/aprendizado-frontend/design/modelo-de-conceito.md` (formato; frente A; SOMENTE LEITURA).
3. `/workspace/copy-fontes/INDICE.md` → os 4 `.txt` por seção (FORA do Git; nunca copiar texto).
4. Evidência do repo: docs 24 §1.1, 25 §1, 26, 30, 31 §1.1; tópicos 28 e 36 p1–8.

## Touch
- `03_conhecimento/design/conceitos/49-*.md` … `03_conhecimento/design/conceitos/61-*.md` (13 arquivos novos)
- `03_conhecimento/copy/` (pasta nova, inteira)
- este MD

## Do not touch
- Arquivos gerais da raiz (README, MANIFESTO, AGENTS, RITUAIS…), `03_conhecimento/design/README.md`, `03_conhecimento/design/mapa.md`,
  `03_conhecimento/design/grafo.json`, `03_conhecimento/design/indice-reverso.md`, `03_conhecimento/design/glossario.md`, `03_conhecimento/design/fontes.md`,
  `03_conhecimento/design/trilha-de-treino.md`, `03_conhecimento/topicos/30-*`, `docs/diario/execucoes/README.md`, conceitos 01–48 e 62–64.
- Qualquer coisa em `/workspace/aprendizado-frontend` (worktree da frente A).
- Texto dos `.txt` de `/workspace/copy-fontes` (direitos).

## Aceite
- [x] 13 conceitos (49–61) com YAML completo, 13 seções do modelo (12 escritas + "Ligações", gerada pelo gerador),
      evidência marcada **com data**, regras com limiar **e fonte na linha**, medida com ferramenta, treino.
- [x] 51 e 52: cada regra com evidência de grande marca lida na fonte e exemplo "ruim → bom" (genérico + BR).
- [x] 53–61: ≥ 2 marcas, sites ou bibliotecas de referência por conceito.
- [x] `03_conhecimento/copy/08-por-fonte/`: um doc por fonte (útil, regras, quando não usar, exemplos próprios, conceitos).
- [x] Rotas por tarefa em todos os índices de `03_conhecimento/copy/`.
- [x] `03_conhecimento/copy/` com README geral (rotas por tarefa), índice por subpasta e por grupo; docs detalhados das 4 fontes.
- [x] Cada doc de `03_conhecimento/copy/` liga a conceitos 49–61; cada conceito liga de volta a `03_conhecimento/copy/`.
- [x] `03_conhecimento/copy/FONTES.md` com as 4 fontes, data de leitura e regra de direitos; nenhuma citação ≥ 15 palavras.
- [x] Seção "Para somar no merge final" preenchida (o que vai para mapa, grafo, README, glossário, fontes, trilha).
- [x] Gerador `--conferir` rodado só no fim; resultado registrado.

## Tópicos
### T0 — Abertura
Estado: feito
Log:
- 2026-10-27 — Leitura feita (prompts, regras, proposta, modelo da frente A completo). MD criado.

### T1 — Evidência do repositório (docs 24, 25, 26, 30, 31; tópicos 28, 36)
Estado: feito
Log:
- 2026-10-27 — Lidos: doc 24 §1.1 (Y01–Y04) e §1.3 (Y08–Y10), §2.1, §2.3; doc 25 §1 (GoodUI, Baymard, CXL,
  Growth.Design, Copyhackers, Really Good Emails, Landingfolio, Lapa, Unbounce, NN/g sludge) e §5; doc 26 C01–C20 e §2;
  doc 30 M28–M30 e §2.8; doc 31 R01–R05 e §2.1; tópico 28 inteiro; tópico 36 passos 1–10, parâmetros, medição.
- Decisão: `conceitos:`/`tensoes:` do YAML só com ids que existem nesta branch (01–17, 49–61) ou que a frente A já
  criou (`animacao-e-transicao`, `sistema-de-design`). Vizinhos de outras frentes (voz e tom, erro e recuperação,
  formulários, primeira dobra…) ficam no texto e na lista "Para somar no merge final", porque os ids ainda não
  existem e o gerador da frente A recusa vizinho inexistente.
- Decisão: teste com o gerador NOVO (frente A) em `--seco`, numa cópia temporária fora do repo, porque o gerador
  desta branch (antigo) regrava `03_conhecimento/design/mapa.md` e afins (proposta §1 item 10) e não conhece `familia: copy`.

### T2 — Leitura das 4 fontes novas
Estado: feito
Log:
- 2026-10-27 — Lidos por seção (via `INDICE.md`), fora do Git, sem copiar texto:
  - Dispositivos de Engenharia Social: os 38 itens (p1–p13), inteiros.
  - Apostila LightCopy 2023: as 59 páginas, inteiras (L1–L4411).
  - Tyson 4D, mega-curso: passos 1–2 (só e-mail: tamanho e processo), 3 (fundamentos), 4 e 6 (revisões
    comentadas), 5 (psicologia), 7 (estruturas de e-mail), 8 (landing pages), recap; 19 (sequências), 21 (VSL),
    22 (IA), 23 (criar landing), 24 (funis). **Não lidos** (fora do escopo "criar copy melhor"): passos 9–18
    (portfólio, prospecção, outreach, marca pessoal, logística, calls de venda) e 20 (automação).
  - Tyson 4D, guia 2025: inteiro (é roteiro de estudo; pouco conteúdo de copy próprio).
- Leitura crítica: as fontes vêm do marketing de infoproduto. Técnica útil (premissas, prova, ritmo, estruturas,
  oferta) vai para `03_conhecimento/copy/` traduzida para interface; o que é manipulação (escassez falsa, "tarja de curiosidade",
  link de destino escondido, clickbait) entra **como anti-padrão**, com o motivo (confiança, WCAG 2.4.4, CDC).
- Plano da pasta `03_conhecimento/copy/` (7 subpastas por assunto + `README.md`, `FONTES.md`, `CONCEITOS.md`,
  `04_recursos/ferramentas/revisar-copy.mjs`).

### T3 — Conceitos 49–61
Estado: feito
Log:
- 2026-10-27 — 13 conceitos escritos (`03_conhecimento/design/conceitos/49-…` a `61-…`), todos `estado: pronto` (fonte marcada,
  regra com limiar, medida com ferramenta, artefato do repo, treino). Ids: titulo-que-diz-o-trabalho, especificidade,
  microcopy-de-acao, mensagens-de-erro-e-sistema, objecao-e-resposta, texto-escaneavel (copy); ordem-do-argumento,
  chamada-para-acao, prova-e-confianca, preco-e-ancoragem, atrito, coerencia-de-destino, experimentacao (conversão).
- Vizinhos simétricos dentro de 49–61; vizinhos fora da família só com ids que existem (hierarquia, tipografia,
  enfase-e-ponto-focal, processo-e-brief) → o gerador vai listar "vizinho sem volta" (lacuna, não pendência).
- Limiares que são desta base (não da fonte) estão marcados [INFERÊNCIA].
- Links no texto para conceitos que só existem depois do merge: `46-sistema-de-design.md` (frente A), e menções sem
  link aos conceitos de voz e tom, erro e recuperação, formulários, layout e 64 (decisão registrada).

### T4 — Pasta 03_conhecimento/copy/ (docs por assunto)
Estado: feito
Log:
- 2026-10-27 — 20 docs em 7 subpastas: 01-fundamentos (4), 02-estruturas-e-formulas (4), 03-titulos-e-ganchos (2),
  04-historias-e-engenharia-social (3), 05-oferta-e-objecoes (2), 06-microcopy-e-interface (2),
  07-checklists-e-revisao (3). Cada doc: "Sobe para", conceitos 49–61 que realiza, fontes, sumário, conteúdo com
  marca de evidência datada, tradução para interface, exercícios.
- `03_conhecimento/copy/ferramentas/revisar-copy.mjs` (Node, sem dependências): revisão automática com alertas que citam o conceito.
  Testado em 4 amostras (md ruim: 9 alertas; md bom: 0; html com "OK"; json com "inválido"); `--estrito` → código 1.
- Direitos: checagem de sobreposição literal de 6+ palavras contra os 4 `.txt`; corrigidos 9 trechos próximos demais
  (exemplos da fonte trocados por exemplos novos). Sobram só: as 2 citações registradas em `FONTES.md` (LC p3, T4D
  passo 5), o nome do dispositivo nº 2 e a fórmula "premissa 1 + 2 + 3".

### T5 — Índices multi-hierárquicos e FONTES.md
Estado: feito
Log:
- 2026-10-27 — Escada: `03_conhecimento/copy/README.md` (contexto, mapa, 13 rotas por tarefa, conexões, como acrescentar, lacunas) →
  `03_conhecimento/copy/NN-*/README.md` e `03_conhecimento/copy/ferramentas/README.md` (tabela Item, grupos, ferramentas e conexões) →
  sumário no topo de cada doc. `03_conhecimento/copy/CONCEITOS.md` é o índice do grupo de conceitos 49–61 (pergunta, docs que o
  realizam, grafo local). `03_conhecimento/copy/FONTES.md`: 4 fontes com data, o que foi e não foi lido, confiabilidade, citações.
- Ajuste ao padrão de índice da frente A (lido no fim, `03_conhecimento/design/modelo-de-conceito.md` §Padrão de índice):
  "Sobe para:", colunas Item / O que é / Quando ler ou usar, "Como acrescentar".

### T6 — Teste e fechamento
Estado: feito
Log:
- 2026-10-27 — O gerador desta branch é o antigo (regrava arquivos gerados). Teste feito com o gerador e o conferidor
  NOVOS da frente A numa **cópia temporária** (`/tmp/sim-merge` = worktree da frente A + conceitos 49–61 + `03_conhecimento/copy/`),
  sem gravar nada (`--seco`) e sem tocar nenhum worktree.
- 1ª rodada: muitas pendências porque o modelo da frente A ganhou regras depois da minha leitura inicial (data em toda
  fonte e marca; "Evidência de mercado" obrigatória; regra com limiar **e** fonte na mesma linha; regra de vídeo
  `[SEM VISUAL]` em `REGRAS_DE_EXECUCAO.md`). Corrigido: datas em fontes e marcas (data do doc ou da leitura),
  `[LEGENDA…]` → `[LIDO data: …, legenda]`, `[SEM VISUAL 2026-10-27]` em 6 exemplos visuais dos teardowns R02/R03 e
  M28 (a regra do 49 sobre imagem no celular deixou de generalizar), fonte citada em uma regra com limiar de 53, 54,
  56, 57, 58, 60 e 61 (o 61 ganhou a regra "< 10 mil usuários/mês → não use A/B").
- **Resultado final** (`node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --seco` na simulação):
  `conceitos: 32 · pendências: 0 · lacunas: 9`. Lacunas desta frente: 5 "vizinho sem volta" (lado de 05, 08, 14, 16).
  As outras 4 (docs, ferramentas, toolkit, clones sem conceito) são da frente F.
- `node 04_recursos/ferramentas/conferir-indices.mjs` na simulação: única falha `03_conhecimento/design/conceitos/README.md` não cita 49–61 —
  é arquivo gerado; some quando o gerador rodar sem `--seco` no merge.
- Link-check local (`/tmp/checklinks.py`, links e âncoras de 45 arquivos): 2 links pendentes por dependerem da frente
  A — `03_conhecimento/copy/CONCEITOS.md → 03_conhecimento/design/modelo-de-conceito.md` e `51 → 46-sistema-de-design.md`.

### T7 — Correções da auditoria 1 (`/workspace/prompts/frenteD-correcoes-pendentes.md`)
Estado: feito
Ler (e só isto): `/workspace/prompts/REGRAS_DE_EXECUCAO.md` (vídeos e VM), `frenteD-correcoes-pendentes.md`,
`referencias-auditoria-1.md` §3 e benchmarks.
Log:
- 2026-10-28 — Itens 1, 3, 4, 7, 8 já estavam feitos (T3–T6); conferidos. Item 2: Aceite corrigido (13 seções).
- Pesquisa (WebFetch, cada fonte aberta antes de citar): GOV.UK Error message, Error summary, Validation e Button;
  Stripe códigos de recusa; NN/g Error-Message Guidelines (2023-05-14) e Layer-Cake (2019-08-04); Baymard inline
  validation; Vercel Web Interface Guidelines; Mailchimp Voice and tone; Evan Miller (A/B e espiar); Wise preços;
  stripe.com e linear.app (texto). **Não lidas** (não citadas): Polaris error messages (redireciona), Atlassian e
  Material 3 (JS, sem texto), GOV.UK writing guide (índice sem as regras). Registro em `03_conhecimento/copy/FONTES.md`.
- 51 e 52 reescritos: cada regra com marca datada + "ruim → bom" genérico e BR. Achado: **GOV.UK (validar no envio) ×
  Baymard (validar ao sair do campo)** — virou regra de escolha registrada e tensão no 52; a regra antiga ("ao sair do
  campo ou no envio") foi substituída. Stripe: recusa por fraude/cartão perdido/roubado sem motivo revelado.
- Removida uma afirmação não confirmada no 51 ("GOV.UK usa 'Pay' só no passo que paga"); citações literais reduzidas a
  uma por fonte externa.
- Evidência de mercado: 54 (NN/g layer-cake; Stripe e Linear; Vercel), 55 (ordem de seções de Stripe e Linear), 58
  (Wise), 61 (Evan Miller; GrowthBook, PostHog, Vercel Flags). 53, 56, 57, 59, 60 já tinham ≥ 2.
- Item 6: exemplos BR (CPF, CEP, Pix, MEI) agora com genérico ao lado.
- `03_conhecimento/copy/08-por-fonte/` (README + 4 docs); conceitos 49, 50, 53–61 ligam de volta; rotas por tarefa em todos os 10
  índices de `03_conhecimento/copy/`.
- Regra de vídeo (nova): `[SEM VISUAL]` também na anatomia da landing do T4D (passo 8 é tela compartilhada; blocos
  vêm da narração), no detalhe "centralizado/negrito", no passo 23 e nas capturas do PDF da LightCopy (só texto lido).
  Nenhum desses vira regra sozinho.
- VM do Colab: **não usada**. Confirmar visualmente R02/R03 (doc 31) e T4D passo 8 exigiria quadros pontuais; como
  nada visual foi generalizado, ficou como próximo ato opcional (sessão `frenteD-quadros`, `yt-dlp --download-sections`
  + 1 quadro por timestamp, método de `04_recursos/toolkits/estudo-de-videos`).
- Medidas do YAML tinham ganhado data por engano (script de datação); datas tiradas das medidas, mantidas em fontes.

### T8 — Auditoria 2 (`/workspace/prompts/auditoria-2.md`, lista da frente D)
Estado: feito
Ler (e só isto): `REGRAS_DE_EXECUCAO.md`, `auditoria-2.md` (seção frente D).
Log:
- 2026-10-28 — Item 1 (59): Baymard aberta na URL nova → **confirma** 11,3 / 8 / 17% (2024-06-26) e os 5 cortes com %;
  a regra "checkout ≤ 8" agora cita a fonte lida. "Lead ≤ 3" sem fonte primária (só indícios fracos: NP Digital 2024,
  Docalytics via Contently; número atribuído à HubSpot sem original) → [INFERÊNCIA], hipótese a testar. O 59 segue
  `pronto` (regra de checkout com limiar e fonte).
- Item 2: evidência nova, lida e datada, de marcas fora do doc 25 — 53 (Stripe pricing, Notion pricing, Linear pricing
  como contraexemplo), 56 (Stripe, Linear, Notion, Shopify), 57 (Stripe e Vercel customers; Baymard reviews), 59
  (Stripe Docs telefone; Shopify Help campos do checkout), 60 (Google Ads landing page experience; **LCP medido** com
  Lighthouse 12.8.2 local: stripe.com/br 7,6 s, linear.app 16,2 s, shopify.com 4,7 s — 1 execução, celular simulado).
  A API do PageSpeed Insights estourou a cota anônima; por isso o Lighthouse local.
- Item 3 (57): 43% confirmado (Baymard 2017, dados 2025); 89% → **87%** e 52% → **53%** (Baymard 2019) — corrigidos e
  com errata no merge.
- Item 4: 21 citações `05_terceiros/repos_ref/<nome>` no texto trocadas pelo link do GitHub + "não clonado nesta máquina" (vale para
  os 9 clones citados, não só os 5 apontados: nenhum clone existe aqui). YAML `repos:` mantido — o gerador da frente A
  resolve pelo MANIFESTO e gera o link do GitHub.
- Item 5 (52): "31% (título e corpo; o resumo em vídeo diz 32%; Baymard, 2024-01-09)".
- Item 6: itens 15–17 do SOMAR-NO-MERGE.
- Vídeos: nenhum vídeo novo usado; ações de botão observadas só por texto marcadas [SEM VISUAL].

## Para somar no merge final (arquivos gerais que esta frente NÃO edita)
1. **Ordem do merge:** depois da frente A (os conceitos 49–61 usam o formato, as datas e o gerador dela).
2. **Gerador** (frente A): rodar `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --rodapes` sem `--seco` →
   gera `03_conhecimento/design/mapa.md`, `03_conhecimento/design/grafo.json`, `03_conhecimento/design/indice-reverso.md`, `03_conhecimento/design/README.md` (tabela),
   `03_conhecimento/design/conceitos/README.md`, `03_conhecimento/design/familias/copy.md` e `conversao.md`, seções "Ligações" dos 13 conceitos e
   rodapés dos tópicos 16, 20, 23, 26, 28, 35, 36 e docs 24, 25, 26, 30, 31.
3. **Vizinhos de volta** (editar os conceitos da frente A): `14-hierarquia` += `titulo-que-diz-o-trabalho`,
   `texto-escaneavel`; `05-tipografia` += `texto-escaneavel`; `08-enfase-e-ponto-focal` += `chamada-para-acao`;
   `16-processo-e-brief` += `experimentacao`.
4. **Vizinhos entre frentes** (quando os ids existirem): voz e tom (marca, 45) ↔ 51, 52, 54; erro e recuperação (UX)
   ↔ 52; formulários (UX) ↔ 59; primeira dobra e herói (layout, 19) ↔ 49, 56; estrutura de seções (layout, 20) ↔ 55;
   velocidade de carga (qualidade, 34) ↔ 60; decisão registrada (processo, 64) ↔ 61, 59; benchmarking (62) ↔ 49, 55.
5. **README da raiz:** linha da pasta `03_conhecimento/copy/` na tabela de assuntos (nível 0 → `03_conhecimento/copy/README.md`).
6. **design/glossario.md** (+ coluna família): sobrancelha, deck, PPAS, CJN, HSO, premissa, big idea, laço
   problema–solução, quadro/furadeira/decorado, mecanismo único, proposta única, pilha de valor, ancoragem, prova ×
   prova social, scroll stopper, frase-âncora, MDE, SRM, poder estatístico, sludge.
7. **design/fontes.md** (por família, com data): LC, DES, T4D, T25 (2026-10-27) → apontar para `03_conhecimento/copy/FONTES.md`.
8. **design/trilha-de-treino.md:** bloco copy e conversão com os treinos dos conceitos 49–61.
9. **topicos/30** (índice e mapa problema → guia): "escrever copy / herói / erro / oferta" → `03_conhecimento/copy/README.md`.
10. **docs/diario/execucoes/README.md:** linha deste MD.
11. **MANIFESTO** (tabela de estado): famílias copy (6) e conversão (7) prontas; pasta `03_conhecimento/copy/` com 24 docs (20 por
    assunto + 4 por fonte) + ferramenta.
12. **ferramentas/README.md:** citar `03_conhecimento/copy/ferramentas/revisar-copy.mjs` (fica em `03_conhecimento/copy/` por ser ferramenta da pasta).
13. **links/** (`ux-pesquisa.md` ou novo `escrita-de-interface.md`): as fontes externas lidas em 2026-10-28 (GOV.UK
    Error message/summary/Validation/Button, Stripe declines, NN/g error guidelines e layer-cake, Baymard inline
    validation, Vercel WIG, Mailchimp voice and tone, Evan Miller, Wise) — status a conferir com `conferir-links.mjs`.
14. **design/fontes.md:** também as fontes externas acima, com data 2026-10-28.

15. **Confirmação pedida pela auditoria 2 (três itens obrigatórios):**
    - (a) `03_conhecimento/design/conceitos/README.md` passa a listar 49–61 (gerado pelo gerador sem `--seco`; hoje é a única falha do
      `conferir-indices`);
    - (b) `docs/diario/execucoes/README.md` cita este MD (`indice-D-copy-conversao--MD_EXECUCAO.md`), com link corrigido
      para o caminho da main;
    - (c) volta cruzada: `05-tipografia` += `texto-escaneavel`; `08-enfase-e-ponto-focal` += `chamada-para-acao`;
      `14-hierarquia` += `titulo-que-diz-o-trabalho`, `texto-escaneavel`; `16-processo-e-brief` += `experimentacao`.
16. **Erratas em docs gerais (achadas lendo as fontes em 2026-10-28):**
    - doc 25 §1.2: os números da Baymard (11,3 campos em média; 8 bastam; 17% abandonaram) estão **confirmados** na URL
      nova `/research-articles/checkout-flow-average-form-fields` (2024-06-26) — trocar [NÃO CONFIRMADO] por [LIDO];
    - doc 26 C11: "52% procuram negativas" → **53%**; "89% dos sites não respondem" → **87%** (Baymard, 2019-08-06, lido
      em 2026-10-28);
    - pacote `referencias-auditoria-1.md` §3: "~23 vs ~12–14 campos" não confere com a página atual (11,3 e 8).
17. **Clones citados e não presentes em `05_terceiros/repos_ref/` nesta máquina** (estão no MANIFESTO; os docs citam o GitHub):
    growthbook, posthog-js, vercel-flags, formbricks, vercel-shop, hydrogen, dawn, cal-diy, web-interface-guidelines.
    Se a máquina do merge precisar deles: `node 04_recursos/ferramentas/clonar-repos-ref.mjs <nomes>` (ou VM).

## Sessões
### Sessão 1 — 2026-10-27 (Claude Code, chat da frente D)
- **Feito:** conceitos 49–61 (`pronto`, 0 pendências no gerador novo em simulação); pasta `03_conhecimento/copy/` com 20 docs, 10
  índices (`README` geral, 7 de subpasta, ferramentas, `CONCEITOS.md`), `FONTES.md` e `revisar-copy.mjs`; MD de execução.
- **Não feito (com motivo):** commit, merge e push (proibidos nesta frente); arquivos gerais e gerados (lista acima);
  vizinhos de volta em 05/08/14/16 (arquivos da frente A); leitura dos passos 9–18 e 20 do T4D (fora do escopo);
  nenhum teste com pessoas ou A/B (as medidas descritas ficam para o uso real).
- **Teste rodado:** gerador e conferidor de índices da frente A em `--seco` sobre cópia temporária; link-check e
  checagem de sobreposição literal; 4 amostras do `revisar-copy.mjs`.
- **Próximo ato:** merge da frente A → merge desta branch → itens 2–12 da lista acima por um agente só → gerador sem
  `--seco` → `conferir-indices.mjs --conferir`.

### Sessão 2 — 2026-10-28 (Claude Code, chat da frente D) — auditoria 1
- **Feito:** T7 inteiro (ver log): 51/52 com marcas lidas na fonte, 53–61 com ≥ 2 referências, BR + genérico,
  `03_conhecimento/copy/08-por-fonte/`, rotas em todos os índices, `[SEM VISUAL]` onde a regra de vídeo pede, FONTES.md atualizado.
- **Não feito (com motivo):** commit (proibido); quadros de vídeo na VM (nada visual foi generalizado; opcional);
  fontes que não abriram (Polaris, Atlassian, Material 3) não citadas.
- **Teste rodado:** ver T6 (repetido no fim desta sessão; resultado abaixo).
- **Próximo ato:** o mesmo da sessão 1.
- **Resultado dos testes (2026-10-28, simulação recriada com o estado atual da frente A):** gerador `--seco`
  pendências 0 / lacunas 9 (as mesmas 5 "vizinho sem volta" desta frente); `conferir-indices.mjs` 58 pastas, 1 falha
  (`03_conhecimento/design/conceitos/README.md`, gerado no merge); link-check 50 arquivos, 2 links que dependem da frente A;
  sobreposição literal com as fontes: nada novo; `revisar-copy.mjs --estrito` → 1 com alertas (esperado).

### Sessão 3 — 2026-10-28 (Claude Code, chat da frente D) — auditoria 2
- **Feito:** T8 inteiro (itens 1–6 da lista). Ajuste extra: o gerador da frente A passou a exigir a data **no fim** de
  cada fonte (`— AAAA-MM-DD`); 12 fontes `— lidos em AAAA-MM-DD` reescritas; uma marca `[NÃO CONFIRMADO]` sem data no 59
  virou texto; a regra de checkout do 59 cita "doc 25 §1.2" + `[LIDO 2026-10-28: Baymard]` para o gerador reconhecer.
- **Não feito (com motivo):** commit (proibido); clonar os 9 repositórios (fica para o merge, item 17); mediana de 5
  execuções do Lighthouse (fiz 1 por página; marcado como ordem de grandeza).
- **Teste rodado (item 7, cópia mesclada `/tmp/sim-merge` = worktree A + conceitos 49–61 + `03_conhecimento/copy/` + este MD):**
  gerador `--conferir --seco` → **pendências 0**, lacunas 9 (5 "vizinho sem volta" desta frente, 4 da frente F);
  `conferir-indices.mjs --conferir` → 58 pastas, **2 falhas**, ambas do merge: `03_conhecimento/design/conceitos/README.md` (gerado) e
  `docs/diario/execucoes/README.md` (não cita este MD) — itens 15a e 15b; link-check: 2 links que dependem da frente A;
  marcas sem data: 0 (2 em `03_conhecimento/copy/FONTES.md` corrigidas no fim); trechos copiados das fontes: nada novo.
- **Próximo ato:** merge A → merge D → itens 2–17 do SOMAR-NO-MERGE → gerador sem `--seco` → `conferir-indices --conferir`.
