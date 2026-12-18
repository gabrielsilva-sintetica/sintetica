# MD de execução — `indice/qualidade-layout` (frente B do índice)

```
Projeto:     aprendizado-frontend (super-repositório de design; ver MANIFESTO.md)
Branch:      indice/qualidade-layout (worktree /workspace/af-layout, a partir da main aff9ad7)
Assignee:    Claude Code (chat próprio da frente B)
Packet:      pedido do Gabriel, 2026-10-28: conceitos 19–23 (layout) e 34–43 (qualidade) no formato da frente A,
             evidência de mercado com ≥ 2 grandes marcas de fontes diferentes, lidas ou medidas e datadas;
             índices nas pastas tocadas. Sem commit, merge nem push.
Ref_commit:  aff9ad7
Aberta em:   2026-10-28
Estado da branch: execução concluída (2026-10-28); sem commit, à espera do merge final
```

## Contexto e prioridade
1. Prioridade 1: conceitos 34–43 (qualidade) e 19–23 (layout) no formato de `03_conhecimento/design/modelo-de-conceito.md` (frente A),
   com regra de decisão com limiar **e fonte na linha**, medida com ferramenta, treino.
2. Prioridade 2: "Evidência de mercado" com ≥ 2 grandes marcas ou design systems de fontes diferentes, lidas
   (WebFetch) ou medidas (DevTools/Lighthouse), datadas.
3. Prioridade 3: índice das pastas tocadas; lista "Para somar no merge final".
Feature (conceito útil, ligado e verificável) primeiro; perfeccionismo depois.

## Ler (e só isto)
1. `/workspace/prompts/aprendizado-frontend-primeira-sessao.md`, `/workspace/prompts/REGRAS_DE_EXECUCAO.md`,
   `/workspace/prompts/sessao1-saida.md` (proposta aprovada).
2. `/workspace/aprendizado-frontend/design/modelo-de-conceito.md` e `…/design/conceitos/11-gestalt.md` (frente A, SOMENTE
   LEITURA); `/workspace/af-copy/design/conceitos/59-atrito.md` (frente D, SOMENTE LEITURA).
3. `/workspace/prompts/auditoria-2.md` ("Erros concretos") e `/workspace/prompts/referencias-auditoria-1.md`.
4. Evidência do repo (proposta §3): layout — tópicos 04, 05, 11, 28, 36 p17; docs 10, 15, 17, 25, 27, 29; 24 §1.6–1.7;
   35 §5. Qualidade — docs 06–14, 35; 31 §1.3, §1.5; tópicos 01, 15–20, 26, 27, 29. Sempre pelo índice/título de
   seção antes do corpo.

## Touch
- `03_conhecimento/design/conceitos/19-*.md` … `23-*.md` e `34-*.md` … `43-*.md` (15 arquivos novos)
- `04_recursos/ferramentas/medir-qualidade-layout.py` (novo; F11: a medição desta frente virou ferramenta) + 1 linha em
  `04_recursos/ferramentas/README.md` (índice da pasta tocada)
- este MD

## Do not touch
- Arquivos gerais da raiz (README, MANIFESTO, AGENTS, RITUAIS…), docs 01–35, `03_conhecimento/topicos/*`, `03_conhecimento/design/README.md`,
  `03_conhecimento/design/conceitos/README.md`, `03_conhecimento/design/mapa.md`, `03_conhecimento/design/grafo.json`, `03_conhecimento/design/indice-reverso.md`,
  `03_conhecimento/design/glossario.md`, `03_conhecimento/design/fontes.md`, `03_conhecimento/design/trilha-de-treino.md`, `03_conhecimento/design/familias/*`,
  `docs/diario/execucoes/README.md`, conceitos de outras frentes.
- Qualquer coisa em `/workspace/aprendizado-frontend` (frente A) e `/workspace/af-copy` (frente D).
- Gerador: só com `--seco`, e só numa cópia temporária mesclada, no fim.

## Aceite
- [x] 15 conceitos com YAML completo e as 12 seções escritas (+ "Ligações", gerada no merge).
- [x] Toda fonte do YAML termina com "— AAAA-MM-DD"; toda marca do corpo com data.
- [x] `pronto` só com regra com limiar + fonte na linha, sem apoio só em [SEM VISUAL]/[NÃO CONFIRMADO].
- [x] Evidência de mercado: ≥ 2 marcas/design systems de fontes diferentes, lidas ou medidas, datadas, em todos.
- [x] Vídeos: só pelos docs; exemplo visual sem frame = [SEM VISUAL AAAA-MM-DD: não confirmado], sem generalizar.
- [x] Clones: nenhum `05_terceiros/repos_ref/<nome>` no corpo (não há clones nesta máquina); link do GitHub com "não clonado
      nesta máquina"; YAML `repos:` só com nomes do `05_terceiros/repos_ref/MANIFESTO.md`.
- [x] Medições locais registradas como desvio de VM, com comando para repetir na VM.
- [x] Seção "Para somar no merge final" completa.
- [x] Teste final numa cópia mesclada (A + B): gerador `--conferir --seco` e `conferir-indices --conferir`.

## Tópicos
### T0 — Abertura
Estado: feito
Log:
- 2026-10-28 — Leitura feita (prompts, regras, proposta, modelo, 11-gestalt, 59-atrito, auditoria 2, referências,
  MANIFESTO, RITUAIS, AGENTS). MD criado. `05_terceiros/repos_ref/` desta máquina só tem `MANIFESTO.md` e `README.md` (0 clones).

### T1 — Evidência do repositório
Estado: feito
Log:
- 2026-10-28 — Lidos pelos títulos de seção e depois só as seções úteis: tópicos 01, 04, 05, 15–20, 26–28 (resumo,
  parâmetros, armadilhas), 36 passos 10–18 e parâmetros; docs 35 (inteiro), 31 §1.3 e §1.5, 24 §1.6–§1.7, 29 §0.3,
  15 §4, 28 S04–S07; títulos de 10, 11, 13, 14, 17, 27.
- Datas das marcas: docs 06–15 = 2026-10-01, 16–28 = 2026-10-23, 29–35 = 2026-10-24; tópicos 01–29 = 2026-10-01,
  35–36 = 2026-10-23 (mesma convenção da frente A).

### T2 — Fontes externas lidas (WebFetch, 2026-10-28)
Estado: feito
Log:
- Lidas e citadas: web.dev (optimize-lcp, inp, optimize-inp, cls, strict-csp, rendering-on-the-web,
  third-party-javascript); WCAG 2.2 Understanding (1.4.10, 2.4.11, 2.4.13, 2.5.3, 2.5.8, 2.3.3); GOV.UK Design System
  (layout, table, focus states, cookie banner) e Service Manual (progressive enhancement); IBM Carbon (2x Grid, data
  table); GitHub Primer (layout); Android (window size classes); Apple HIG (layout e accessibility, versão JSON); AWS
  Cloudscape (content density); NN/g (fold manifesto 2015, data tables 2022, dashboards 2017, layer-cake 2019,
  zigzag 2017); Next.js (server and client components); Astro (islands); MDN (prefers-reduced-motion, container
  queries); Google Search Central (JS SEO basics, title links); llmstxt.org; M. Ström-Awn (UI Density).
- Não abriram: NN/g scrolling-and-attention (403; o número 57%/74% do pacote de referências **não** foi usado),
  Material 3 (página sem corpo), Atlassian grid (vazia), Polaris layout (redireciona para shopify.dev; não seguido),
  NN/g content-dense (404).

### T3 — Medição de 14 marcas na VM do Colab
Estado: feito
Log:
- 2026-10-28 — Sessão `indice-qualidade-layout` (nome da branch sem a barra), aberta com `04_recursos/toolkits/pesquisa-na-vm/vm.sh
  abre` (rodou direto no Linux, sem `wsl`). Script novo `04_recursos/ferramentas/medir-qualidade-layout.py` enviado à VM; teste com
  1 alvo, depois lote destacado (Popen) de 14 páginas iniciais: Apple, Stripe, Linear, Vercel, Airbnb, GOV.UK, GitHub,
  Shopify, Notion, IBM, Figma, Mercado Livre, BBC, Nubank. Por alvo: 1440 e 375 (layout), 375 sem JS, 5 cargas frias
  a 375 com CPU 4× e rede 150 ms / 1,6 Mb/s (medianas). ≈ 3 min por alvo; ≈ 45 min no total, trabalhando em paralelo.
- Resultados trazidos por `colab download` para o scratchpad (`/tmp/fb/vm/mql_out/*.json`, fora do Git; só números
  entram nos conceitos). Sessão desligada com `colab stop -s indice-qualidade-layout`; `colab sessions` = nenhuma.
- **Limites declarados nos conceitos:** CPU da VM não calibrada (LCP/TBT servem para comparar marcas, não para comparar
  com o CrUX); o CLS do script é a **soma** dos deslocamentos (teto do CLS de janela do web.dev); ações dentro de
  `header`/`nav` não contam como "ação na dobra"; folhas de estilo de outra origem não são legíveis (Stripe); a Airbnb
  serviu à VM uma variante de 30 KB (fora das tabelas).
- **Desvio local (registrado):** os cabeçalhos de segurança (`script-src` por diretiva) foram lidos com `curl -sD -` na
  máquina local — 14 requisições leves, porque o campo `csp_unsafe_inline_script` do script olhava a CSP inteira e não
  a diretiva (corrigir no script). Para repetir na VM:
  `colab exec -s <sessão> --timeout 170` com o laço de `curl -s -m 20 -D - -o /dev/null -A "<UA>" <url>` e o mesmo
  `grep` por `script-src` usado aqui; Stripe (307) e IBM (303) responderam com redirecionamento — repetir seguindo a
  URL final.

### T4 — Conceitos 34–43 (qualidade) e 19–23 (layout)
Estado: feito
Log:
- 2026-10-28 — 15 conceitos escritos no modelo da frente A, todos `pronto` (regra com limiar e fonte na linha, sem
  apoio só em [SEM VISUAL]/[NÃO CONFIRMADO]). Toda "Evidência de mercado" tem ≥ 2 marcas ou design systems de fontes
  diferentes, lidos ou medidos e datados (medição própria de 14 marcas + leitura de GOV.UK, Carbon, Primer, Cloudscape,
  Apple, Google/web.dev, Next.js etc.).
- Números que **não** viraram regra com fonte e ficaram como [INFERÊNCIA]: herói ≤ 0,9 da altura (19), barra lateral
  só com ≥ 600 px ao conteúdo (22), ≥ 80% do texto sem JS (38), ≤ 3 hosts de terceiros (42), `llms.txt` a partir de 20
  páginas (43). Cada conceito tem outras regras com fonte que sustentam o `pronto`.
- Vídeos: só pelos docs; os trechos usados (docs 24 Y16–Y18, 28 S04–S07, 31 R04, R09–R11, R16–R17) são texto-base ou
  legenda sem exemplo visual; o 23 declara [SEM VISUAL 2026-10-28: não confirmado] e nenhuma regra depende de quadro.
- Clones: 0 nesta máquina; no corpo, só link do GitHub com "não clonados nesta máquina"; `repos:` do YAML só com
  nomes do `05_terceiros/repos_ref/MANIFESTO.md` (um nome inválido, `every-layout`, foi tirado do 22).
- Voltas internas entre conceitos B acertadas (21↔22, 20↔22, 36↔40, 38↔40, 37↔42).

### T5 — Teste final (cópia temporária mesclada A + B)
Estado: feito
Log:
- 2026-10-28 — Cópia em `/tmp/mergeAB` (worktree da A, sem `.git`, + os 15 conceitos, o script, este MD e a linha do
  README de `04_recursos/ferramentas/`).
- `node 04_recursos/ferramentas/gerar-mapa-de-design.mjs --conferir --seco` → **34 conceitos · 35/36 tópicos (o 01 agora ligado,
  pelo 37) · 24/35 docs · 91/142 clones · 815 ligações · 0 pendências · 25 lacunas · 35 arquivos mudariam**; saída 0.
- `node 04_recursos/ferramentas/conferir-indices.mjs --conferir` → **48 pastas · 2 falhas**, ambas de arquivo gerado/geral que só
  o merge grava: `03_conhecimento/design/conceitos/README.md` não cita 19–23 e 34–43; `docs/diario/execucoes/README.md` não cita este
  MD. Saída 1 por causa delas (mesma situação da frente D na auditoria 2).
- As 25 lacunas: 20 "vizinho sem volta" para conceitos da frente A (lista abaixo) + docs, ferramentas, toolkit e
  clones órfãos (frente F).

## Para somar no merge final
1. **`03_conhecimento/design/conceitos/README.md`** (gerado): regenerar com 19–23 e 34–43.
2. **`docs/diario/execucoes/README.md`**: linha `| indice-B-qualidade-layout--MD_EXECUCAO.md | Frente B do índice:
   conceitos 19–23 (layout) e 34–43 (qualidade); medição de 14 marcas na VM | 03_conhecimento/design/conceitos/19–23, 34–43;
   04_recursos/ferramentas/medir-qualidade-layout.py |`.
3. **Gerador (frente A, `04_recursos/ferramentas/gerar-mapa-de-design.mjs`)**: tirar o tópico 01 de `EXCECOES.topico` (agora ligado
   pelo conceito 37); acrescentar à `FONTE_NA_REGRA` nomes usados aqui que hoje só passam por outra palavra da linha:
   `Primer`, `Cloudscape`, `Google`, `MDN`, `Next\.js`, `Astro`, `Ström-Awn`, `llmstxt`.
4. **Volta dos vizinhos nos conceitos da frente A** (`conceitos:` do YAML):
   - 08 ênfase → `primeira-dobra-e-heroi`, `velocidade-de-carga`; 14 hierarquia → `primeira-dobra-e-heroi`,
     `estrutura-e-sequencia-de-secoes`, `dados-densos`, `semantica-e-nomes`, `encontrabilidade`;
   - 12 ritmo → `estrutura-e-sequencia-de-secoes`; 11 gestalt e 03 espaço negativo → `densidade`;
   - 15 grid → `grade-responsiva`; 06 alinhamento → `grade-responsiva`, `dados-densos`;
   - 02 cor e 07 contraste → `dados-densos`, `preferencias-do-usuario`; 09 movimento → `preferencias-do-usuario`;
   - 18 animação → `resposta-a-interacao`, `preferencias-do-usuario`; 05 tipografia → `estabilidade-visual`.
5. **Cortes previstos na proposta (frente A)**: no 08, a parte de LCP passa a apontar para o 34 e a do herói para o 19
   (o próprio 08 linha 40 já anuncia); no 15, o comportamento responsivo aponta para o 22 (linha 37).
6. **Volta cruzada com a frente D** (ids de D não existem na cópia A+B, por isso ficaram fora do YAML): 19 ↔
   `titulo-que-diz-o-trabalho`, `chamada-para-acao`; 20 ↔ `ordem-do-argumento`, `prova-e-confianca`; 43 ↔
   `titulo-que-diz-o-trabalho`; 21/23 ↔ `texto-escaneavel`; 36/42 ↔ `atrito` (banner e consentimento).
7. **Frente C (UX)**: 23 ↔ estados (vazio/carregando/erro) e busca e filtros; 40 ↔ toque e modos de entrada; 35 ↔
   estados e retorno.
8. **Erratas** (tópico 30): (a) tópico 20 — "title ≤ ~60 caracteres" é prática; o Google não fixa limite (Title links,
   lido 2026-10-28); (b) tópico 16 — "alvos ≥ 44 px" é a meta de toque (Apple HIG/WCAG 2.5.5 AAA); o mínimo AA é
   24 px (WCAG 2.5.8); (c) referências-auditoria-1 — o "57%/74% da NN/g" não foi conferido (página 403) e não foi usado.
9. **`03_conhecimento/design/fontes.md`** (família qualidade e layout): as fontes externas de T2, com data 2026-10-28.
10. **`03_conhecimento/design/glossario.md`**: LCP, INP, CLS, TBT, CSP estrita, nonce, `strict-dynamic`, ilha, fronteira de cliente,
    melhoria progressiva, reflow, classe de tamanho, ponto de quebra, container query, densidade de valor, coluna fixa.
11. **`03_conhecimento/design/trilha-de-treino.md`**: um bloco "layout" (treinos dos 19–23) e um "qualidade" (34–43).
12. **`04_recursos/links/desempenho.md`, `04_recursos/links/acessibilidade.md`, `04_recursos/links/css-e-layout.md`, `04_recursos/links/design-systems.md`**: as URLs de
    T2 com status 200 em 2026-10-28.
13. **`DRIVE.md`**: nada (nenhuma captura gerada; só JSON no scratchpad).
14. **Correção no script** (F8): `csp_unsafe_inline_script` deve ler só a diretiva `script-src` e seguir redirecionamento.

## Sessões
### 2026-10-28 — execução completa
**Feito:** T0–T5 (acima).
**Não feito (motivo):** README de `03_conhecimento/design/conceitos/` e de `docs/diario/execucoes/` (arquivos gerados/gerais: merge);
voltas nos conceitos da A e da D (arquivos de outras frentes: merge); medição de tabelas públicas para o 23 (lacuna
declarada no conceito: tabelas densas ficam atrás de login nas 14 marcas).
**Teste rodado:** gerador `--conferir --seco` (0 pendências, saída 0) e `conferir-indices --conferir` (2 falhas, só de
merge) na cópia A+B; varredura de segredos nos arquivos novos (nada).
**Próximo ato (um):** merge final (orquestrador) aplicando a lista "Para somar no merge final".
